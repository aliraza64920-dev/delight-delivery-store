import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { COLOR_BG } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const MAX_ZOOM = 1.5;

type GalleryProps = {
  images: string[];
  name: string;
  emoji: string;
  color: string;
};

export function ProductGallery({ images, name, emoji, color }: GalleryProps) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const suppressClick = useRef(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const [imageSize, setImageSize] = useState<{ src: string; width: number; height: number } | null>(null);
  const panStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const resetView = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const clampOffset = (z: number, o: { x: number; y: number }) => {
    const el = frameRef.current;
    if (!el || z <= 1) return { x: 0, y: 0 };
    const maxX = (el.clientWidth * (z - 1)) / 2;
    const maxY = (el.clientHeight * (z - 1)) / 2;
    return { x: Math.min(maxX, Math.max(-maxX, o.x)), y: Math.min(maxY, Math.max(-maxY, o.y)) };
  };

  const zoomIn = () => {
    const image = imageRef.current;
    if (!image?.naturalWidth || !image.naturalHeight) return;
    // object-contain preserves the source ratio; never magnify beyond source pixels.
    const rect = image.getBoundingClientRect();
    const fittedScale = Math.min(rect.width / zoom / image.naturalWidth, rect.height / zoom / image.naturalHeight);
    setZoom(Math.min(MAX_ZOOM, Math.max(1, 1 / fittedScale)));
    setOffset({ x: 0, y: 0 });
  };

  const toggleZoom = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (zoom > 1) resetView();
    else zoomIn();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size > 1) {
      suppressClick.current = true;
      panStart.current = null;
    } else {
      suppressClick.current = false;
      panStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const start = panStart.current;
    if (!pointers.current.has(e.pointerId) || !start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 6) suppressClick.current = true;
    if (zoom > 1 && suppressClick.current) {
      setOffset(clampOffset(zoom, { x: start.ox + dx, y: start.oy + dy }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (e.type === "pointercancel") suppressClick.current = true;
    if (pointers.current.size === 0) panStart.current = null;
  };

  const go = (dir: 1 | -1) => {
    setIndex((i) => (i + dir + images.length) % images.length);
    resetView();
  };

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setFullscreen(false); resetView(); }
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, images.length]);

  const current = images[index];
  const bg = COLOR_BG[color] ?? "bg-baby";

  const stage = (
    <div
      ref={frameRef}
      className={cn("relative flex aspect-square w-full items-center justify-center overflow-hidden select-none", bg, zoom > 1 ? "cursor-grab" : "cursor-zoom-in")}
      style={{ touchAction: zoom > 1 ? "none" : "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={toggleZoom}
      role="img"
      aria-label={name}
    >
      {current ? (
        <img
          ref={imageRef}
          src={current}
          onLoad={(e) => setImageSize({ src: current, width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
          alt={name}
          draggable={false}
          className="h-full w-full object-contain transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`, maxWidth: imageSize?.src === current ? imageSize.width : undefined, maxHeight: imageSize?.src === current ? imageSize.height : undefined }}
        />
      ) : (
        <span className="text-[8rem]" role="img" aria-label={name}>{emoji}</span>
      )}
    </div>
  );

  return (
    <div>
      {!fullscreen && (
        <div className="soft-card relative overflow-hidden">
          {stage}
          <div className="absolute right-3 top-3 flex gap-2">
            <Button size="icon" variant="secondary" title="Zoom in" aria-label="Zoom in" onClick={zoomIn} disabled={zoom > 1} className="rounded-full bg-card/90 shadow"><ZoomIn /></Button>
            <Button size="icon" variant="secondary" title="Zoom out" aria-label="Zoom out" onClick={resetView} disabled={zoom <= 1} className="rounded-full bg-card/90 shadow"><ZoomOut /></Button>
            <Button size="icon" variant="secondary" title="Full screen" aria-label="Full screen" onClick={() => { resetView(); setFullscreen(true); }} className="rounded-full bg-card/90 shadow"><Maximize2 /></Button>
          </div>
          {zoom > 1 && (
            <Button size="sm" variant="secondary" onClick={resetView} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-card/90 shadow">Reset zoom ({zoom.toFixed(1)}x)</Button>
          )}
        </div>
      )}

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <Button key={`${src}-${i}`} size="icon" variant="ghost" title={`Photo ${i + 1}`} aria-label={`Photo ${i + 1}`} aria-pressed={i === index} onClick={() => { setIndex(i); resetView(); }} className={cn("h-16 w-16 shrink-0 overflow-hidden rounded border-2 p-0", i === index ? "border-primary" : "border-transparent")}>
              <img src={src} alt={`${name} — photo ${i + 1}`} className="h-full w-full object-contain" />
            </Button>
          ))}
        </div>
      )}

      {fullscreen && createPortal(
        <div className="fixed inset-0 z-[100] flex flex-col bg-foreground" role="dialog" aria-modal="true" aria-label={`${name} photos`}>
          <div className="flex shrink-0 items-center justify-between p-3 sm:p-4">
            <span className="text-sm font-bold text-primary-foreground">{index + 1} / {images.length}</span>
            <div className="flex gap-2">
              <Button size="icon" variant="secondary" title="Zoom in" aria-label="Zoom in" onClick={zoomIn} disabled={zoom > 1} className="rounded-full bg-card text-foreground"><ZoomIn /></Button>
              <Button size="icon" variant="secondary" title="Zoom out" aria-label="Zoom out" onClick={resetView} disabled={zoom <= 1} className="rounded-full bg-card text-foreground"><ZoomOut /></Button>
              <Button size="icon" variant="secondary" title="Close" aria-label="Close" onClick={() => { setFullscreen(false); resetView(); }} className="rounded-full bg-card text-foreground"><X /></Button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-4">
            {images.length > 1 && (
              <Button size="icon" variant="secondary" title="Previous photo" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-3 z-10 h-11 w-11 rounded-full bg-card text-foreground shadow"><ChevronLeft /></Button>
            )}
            <div className="w-[min(100%,calc(100dvh-6rem))] max-w-3xl">{stage}</div>
            {images.length > 1 && (
              <Button size="icon" variant="secondary" title="Next photo" aria-label="Next photo" onClick={() => go(1)} className="absolute right-3 z-10 h-11 w-11 rounded-full bg-card text-foreground shadow"><ChevronRight /></Button>
            )}
          </div>
        </div>, document.body
      )}
    </div>
  );
}
