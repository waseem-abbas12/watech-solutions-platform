import { NextRequest, NextResponse } from 'next/server';
import { SupportService } from '@/lib/support/support-service';

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q') || undefined;
    const cat = req.nextUrl.searchParams.get('category') || undefined;
    const slug = req.nextUrl.searchParams.get('slug') || undefined;

    if (slug) {
      const article = SupportService.getKnowledgeBaseArticleBySlug(slug);
      if (!article) {
        return NextResponse.json({ success: false, error: 'Article not found.' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: article });
    }

    const articles = SupportService.getKnowledgeBaseArticles(q, cat);
    return NextResponse.json({ success: true, data: articles, count: articles.length });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
