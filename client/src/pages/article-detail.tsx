import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Download, 
  Eye, 
  Calendar, 
  User, 
  Building2, 
  FileText,
  Copy,
  ExternalLink,
  BookOpen
} from "lucide-react";
import type { ArticleWithDetails } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function ArticleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const { data: article, isLoading } = useQuery<ArticleWithDetails>({
    queryKey: ["/api/articles", id],
  });

  const handleCopyCitation = (format: string) => {
    if (!article) return;
    
    const authors = article.authors?.map(a => a.authorName).join(", ") || "Unknown";
    const year = article.publicationDate ? new Date(article.publicationDate).getFullYear() : new Date().getFullYear();
    
    let citation = "";
    switch (format) {
      case "apa":
        citation = `${authors} (${year}). ${article.title}. Ilmiy Maqolalar Platformasi. DOI: ${article.doi || "N/A"}`;
        break;
      case "mla":
        citation = `${authors}. "${article.title}." Ilmiy Maqolalar Platformasi, ${year}.`;
        break;
      case "bibtex":
        citation = `@article{${article.id},\n  title={${article.title}},\n  author={${authors}},\n  year={${year}},\n  doi={${article.doi || "N/A"}}\n}`;
        break;
    }
    
    navigator.clipboard.writeText(citation);
    toast({
      title: "Nusxa olindi",
      description: `${format.toUpperCase()} formatidagi iqtibos nusxa olindi`,
    });
  };

  if (isLoading) {
    return (
      <div className="container py-8 px-4 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container py-8 px-4 max-w-6xl mx-auto">
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Maqola topilmadi</h2>
            <p className="text-muted-foreground">
              So'ralgan maqola mavjud emas yoki o'chirilgan bo'lishi mumkin.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const formattedDate = article.submissionDate 
    ? new Date(article.submissionDate).toLocaleDateString("uz-UZ", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="container py-8 px-4 max-w-6xl mx-auto">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-start gap-3 mb-4">
              <StatusBadge status={article.status} />
              {article.category && (
                <Badge variant="outline">{article.category.name}</Badge>
              )}
            </div>
            
            <h1 className="font-serif text-3xl md:text-4xl font-bold leading-tight mb-4" data-testid="text-article-title">
              {article.title}
            </h1>

            {article.authors && article.authors.length > 0 && (
              <div className="space-y-2 mb-6">
                {article.authors.map((author, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{author.authorName}</span>
                    {author.isCorresponding && (
                      <Badge variant="secondary" className="text-xs">Mas'ul muallif</Badge>
                    )}
                    {author.authorAffiliation && (
                      <>
                        <span className="text-muted-foreground">-</span>
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {author.authorAffiliation}
                        </span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Annotatsiya
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-abstract">
                {article.abstract}
              </p>
            </CardContent>
          </Card>

          {article.keywords && article.keywords.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Kalit so'zlar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {article.keywords.map((keyword, idx) => (
                    <Badge key={idx} variant="secondary">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {article.filePath && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Hujjat
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-lg p-8 text-center border-2 border-dashed">
                  <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground mb-4">
                    {article.fileName || "document.pdf"}
                  </p>
                  <Button className="gap-2" data-testid="button-download-pdf">
                    <Download className="h-4 w-4" />
                    PDF yuklab olish
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Maqola ma'lumotlari</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {article.doi && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">DOI</p>
                  <p className="font-mono text-sm flex items-center gap-2" data-testid="text-doi">
                    {article.doi}
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </p>
                </div>
              )}
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Yuborilgan sana</span>
                </div>
                <span className="text-sm">{formattedDate}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Eye className="h-4 w-4" />
                  <span>Ko'rishlar</span>
                </div>
                <span className="text-sm font-medium">{article.viewsCount || 0}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Download className="h-4 w-4" />
                  <span>Yuklab olishlar</span>
                </div>
                <span className="text-sm font-medium">{article.downloadCount || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Iqtibos olish</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2"
                onClick={() => handleCopyCitation("apa")}
                data-testid="button-cite-apa"
              >
                <Copy className="h-4 w-4" />
                APA format
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2"
                onClick={() => handleCopyCitation("mla")}
                data-testid="button-cite-mla"
              >
                <Copy className="h-4 w-4" />
                MLA format
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2"
                onClick={() => handleCopyCitation("bibtex")}
                data-testid="button-cite-bibtex"
              >
                <Copy className="h-4 w-4" />
                BibTeX
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Harakatlar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {article.filePath && (
                <Button className="w-full gap-2" data-testid="button-download">
                  <Download className="h-4 w-4" />
                  Yuklab olish
                </Button>
              )}
              <Button variant="outline" className="w-full gap-2" data-testid="button-share">
                <ExternalLink className="h-4 w-4" />
                Ulashish
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
