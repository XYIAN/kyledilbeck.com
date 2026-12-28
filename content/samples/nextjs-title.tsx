type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(
  { params }: Props,
): Promise<Metadata> {
  const book = await getBook((await params).slug);
  return {
    title: `${book.title} by ${book.author}`,
    description: book.summary,
  };
}
