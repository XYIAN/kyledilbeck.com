type Props = { params: Promise<{ slug: string }> };

// One finished page per book, made at build time.
export async function generateStaticParams() {
  return (await getBooks()).map(({ slug }) => ({ slug }));
}

export default async function Page({ params }: Props) {
  const book = await getBook((await params).slug);
  return <h1>{book.title}</h1>;
}
