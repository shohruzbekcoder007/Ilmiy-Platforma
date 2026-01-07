import { useQuery } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "@/components/article-card";
import { ArrowLeft, BookOpen, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";
import type { CollectionWithArticles } from "@shared/schema";

export default function CollectionDetailPage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/collection/:id");

  const { data: collection, isLoading } = useQuery<CollectionWithArticles>({
    queryKey: [`/api/collections/${params?.id}`],
    enabled: !!params?.id,
  });

  if (isLoading) {
    return (
      <div className="container py-8 px-4 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="container py-8 px-4 max-w-7xl mx-auto text-center">
        <h1 className="text-2xl font-bold mb-4">To'plam topilmadi</h1>
        <Button onClick={() => setLocation("/browse")} data-testid="button-back-browse">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Orqaga
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <Button 
        variant="ghost" 
        className="mb-6" 
        onClick={() => setLocation("/browse")}
        data-testid="button-back-browse"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Orqaga
      </Button>

      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <BookOpen className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-2xl font-serif">{collection.title}</CardTitle>
              {collection.description && (
                <p className="text-muted-foreground mt-2">{collection.description}</p>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 flex-wrap">
            {collection.volume && (
              <Badge variant="outline" className="text-sm">Tom {collection.volume}</Badge>
            )}
            {collection.issue && (
              <Badge variant="outline" className="text-sm">Son {collection.issue}</Badge>
            )}
            <Badge variant="secondary" className="text-sm">
              <FileText className="h-3 w-3 mr-1" />
              {collection.articles?.length || 0} maqola
            </Badge>
            {collection.publicationDate && (
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Nashr sanasi: {format(new Date(collection.publicationDate), "dd.MM.yyyy")}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="font-serif text-xl font-semibold mb-4">Maqolalar</h2>
        {collection.articles && collection.articles.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collection.articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Bu to'plamda maqolalar mavjud emas</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
