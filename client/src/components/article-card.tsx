import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { Calendar, Eye, Download, User } from "lucide-react";
import { Link } from "wouter";
import type { ArticleWithDetails } from "@shared/schema";

interface ArticleCardProps {
  article: ArticleWithDetails;
  showStatus?: boolean;
}

export function ArticleCard({ article, showStatus = false }: ArticleCardProps) {
  const formattedDate = article.submissionDate 
    ? new Date(article.submissionDate).toLocaleDateString("uz-UZ", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <Link href={`/article/${article.id}`}>
      <Card 
        className="h-full hover-elevate cursor-pointer transition-all"
        data-testid={`card-article-${article.id}`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg font-semibold leading-tight line-clamp-2">
              {article.title}
            </h3>
            {showStatus && <StatusBadge status={article.status} />}
          </div>
          
          {article.authors && article.authors.length > 0 && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <User className="h-3 w-3" />
              <span className="line-clamp-1">
                {article.authors.map(a => a.authorName).join(", ")}
              </span>
            </div>
          )}
        </CardHeader>
        
        <CardContent className="pb-3">
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {article.abstract}
          </p>
          
          {article.keywords && article.keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {article.keywords.slice(0, 3).map((keyword, idx) => (
                <Badge 
                  key={idx} 
                  variant="secondary" 
                  className="text-xs font-normal"
                >
                  {keyword}
                </Badge>
              ))}
              {article.keywords.length > 3 && (
                <Badge variant="outline" className="text-xs font-normal">
                  +{article.keywords.length - 3}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
        
        <CardFooter className="pt-0 text-xs text-muted-foreground flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formattedDate}
            </span>
            {article.category && (
              <Badge variant="outline" className="text-xs">
                {article.category.name}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1" data-testid={`text-views-${article.id}`}>
              <Eye className="h-3 w-3" />
              {article.viewsCount || 0}
            </span>
            <span className="flex items-center gap-1" data-testid={`text-downloads-${article.id}`}>
              <Download className="h-3 w-3" />
              {article.downloadCount || 0}
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
