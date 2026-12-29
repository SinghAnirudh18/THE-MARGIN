import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const design = await db.category.upsert({
  where: { slug: "design" },
  update: {},
  create: { name: "Design", slug: "design" },
});
const technology = await db.category.upsert({
  where: { slug: "technology" },
  update: {},
  create: { name: "Technology", slug: "technology" },
});
const life = await db.category.upsert({
  where: { slug: "life-notes" },
  update: {},
  create: { name: "Life Notes", slug: "life-notes" },
});
const tags = await Promise.all(
  ["creativity", "slow-living", "craft", "reflection"].map((name) =>
    db.tag.upsert({
      where: { slug: name },
      update: {},
      create: { name: name.replace("-", " "), slug: name },
    }),
  ),
);
const samples = [
  {
    title: "The quiet power of paying attention",
    slug: "the-quiet-power-of-paying-attention",
    excerpt:
      "On noticing the overlooked details that make ordinary days feel extraordinary.",
    coverImage: "/covers/attention.svg",
    categoryId: life.id,
    featured: true,
    tagIds: [tags[1].id, tags[3].id],
    content: `<p>Some of the most useful ideas begin when we stop trying to have them. A little attention can change the shape of an ordinary day.</p><h2>The things we walk past</h2><p>There is a certain kind of beauty in the details that never ask to be seen: the shadow of a window frame, the rhythm of a familiar street, the way a conversation changes after a thoughtful pause.</p><p>These moments are easy to miss because they rarely announce themselves. We often move through a day on our way to the next one.</p><h2>Make room for noticing</h2><p>Paying attention is less a technique than a habit. Leave a little space between things. Take the slower route. Ask one more question.</p><blockquote>Attention is a form of care, and care makes the world feel larger.</blockquote><p>Nothing about the day needs to be remarkable for it to be worth remembering.</p>`,
  },
  {
    title: "Designing for the human on the other side",
    slug: "designing-for-the-human-on-the-other-side",
    excerpt:
      "Good interfaces begin with empathy, clarity, and a willingness to remove what does not help.",
    coverImage: "/covers/design.svg",
    categoryId: design.id,
    featured: false,
    tagIds: [tags[0].id, tags[2].id],
    content: `<p>Every interface is a conversation with a person. The best ones understand what that person is trying to do, then help them do it without getting in the way.</p><h2>Start with a real question</h2><p>Before choosing colors or arranging cards, ask what someone came here to accomplish. What information do they need? What could surprise them?</p><h2>Clarity is a kindness</h2><p>Plain language, useful feedback, and predictable controls make a product feel calm. When something fails, explain what happened and how to recover.</p><p>Design is not decoration added at the end. It is the work of making something useful feel understandable.</p>`,
  },
  {
    title: "Building a slower internet",
    slug: "building-a-slower-internet",
    excerpt:
      "A case for digital places that invite thought instead of demanding constant reaction.",
    coverImage: "/covers/internet.svg",
    categoryId: technology.id,
    featured: false,
    tagIds: [tags[1].id, tags[3].id],
    content: `<p>The internet can be a place to think. We can build spaces that respect attention and make room for nuance.</p><h2>What speed takes away</h2><p>Fast feeds reward the immediate response. Yet many ideas improve when we return to them after a walk, a book, or a night's sleep.</p><h2>Small choices, different outcomes</h2><p>Give people a clear way to leave and return. Favor readable pages, honest navigation, and a quieter default. These are small choices, but together they shape how a place feels.</p><p>Slower does not mean less useful. It can mean more deliberate.</p>`,
  },
];
for (const sample of samples) {
  const { tagIds, ...data } = sample;
  await db.post.upsert({
    where: { slug: data.slug },
    update: {},
    create: {
      ...data,
      status: "PUBLISHED",
      publishedAt: new Date(),
      tags: { connect: tagIds.map((id) => ({ id })) },
    },
  });
}
const first = await db.post.findUnique({ where: { slug: samples[0].slug } });
if (first && (await db.comment.count({ where: { postId: first.id } })) === 0) {
  const parent = await db.comment.create({
    data: {
      postId: first.id,
      name: "Jordan",
      content: "A lovely reminder to slow down and look around.",
      status: "APPROVED",
    },
  });
  await db.comment.create({
    data: {
      postId: first.id,
      parentId: parent.id,
      name: "Alex Morgan",
      content:
        "Thank you, Jordan. That's exactly what I hoped this piece would invite.",
      isAuthor: true,
      status: "APPROVED",
    },
  });
}
await db.$disconnect();
console.log("Seeded categories, tags, articles, and comments.");
