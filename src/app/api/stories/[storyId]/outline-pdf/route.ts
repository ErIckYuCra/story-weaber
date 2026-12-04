import { exportStoryOutline } from "@/app/actions/outline";
import { renderOutlinePdf } from "@/lib/renderOutlinePdf";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ storyId: string }> },
) {
  const { storyId } = await params;
  const text = await exportStoryOutline(storyId);
  const pdfBuffer = await renderOutlinePdf(text);

  return new Response(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Cache-Control": "no-store",
    },
  });
}
