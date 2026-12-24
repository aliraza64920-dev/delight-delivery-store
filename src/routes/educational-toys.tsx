import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/store/ProductCard";

export const Route = createFileRoute("/educational-toys")({
  head: () => ({
    meta: [
      { title: "Educational Toys in Pakistan — Play Town" },
      { name: "description", content: "Explore educational toys at Play Town. Choose play ideas by age, interests and skills, with practical guidance for families in Pakistan." },
      { property: "og:title", content: "Educational Toys in Pakistan — Play Town" },
      { property: "og:description", content: "Age-conscious play ideas and educational toys for curious children." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  errorComponent: () => <div className="section">Couldn't load educational toys. <Link to="/shop" className="underline">Browse all toys</Link></div>,
  component: EducationalToys,
});

function EducationalToys() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const educational = products.filter((p) => p.is_active && (p.category === "Educational Toys" || p.subcategory === "Educational Toys"));
  return (
    <div className="section">
      <h1 className="text-4xl">Educational Toys in Pakistan</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">Learning through play starts with curiosity. At Play Town, explore toys that give children a chance to try ideas, solve small challenges and create something of their own.</p>
      <section className="mt-8 max-w-3xl space-y-4">
        <h2 className="text-2xl">Choose the right play experience</h2>
        <p>Start with the child's interests and the age guidance on each product. Look at the photos, description and what's included before choosing. For young children, check for small parts and follow the toy's safety instructions.</p>
        <h3 className="text-xl">Building and problem-solving</h3>
        <p>Building sets and puzzles can invite children to compare shapes, plan their next step and try again when an idea does not work. Choose a challenge they can enjoy with a little help.</p>
        <h3 className="text-xl">Creative and hands-on play</h3>
        <p>Craft activities offer opportunities to choose colours, arrange patterns and practise handling materials. Join in, ask about their choices and let them explore at their own pace.</p>
        <h3 className="text-xl">Make time for shared play</h3>
        <p>A toy is a starting point, not a promise of a learning result. Short, relaxed sessions with a parent or caregiver can turn play into conversation, turn-taking and discovery.</p>
      </section>
      <section className="mt-10">
        <h2 className="mb-5 text-2xl">Shop Educational Toys</h2>
        {educational.length > 0 ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{educational.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="text-muted-foreground">No toys are currently listed in this category. Browse our other play ideas below.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/shop" search={{ category: "Building Blocks" }} className="pill-btn pill-secondary">Browse Building Blocks</Link>
          <Link to="/shop" search={{ category: "DIY Toys" }} className="pill-btn pill-secondary">Browse DIY Toys</Link>
          <Link to="/shop" className="pill-btn pill-primary">Browse All Toys</Link>
        </div>
      </section>
    </div>
  );
}
