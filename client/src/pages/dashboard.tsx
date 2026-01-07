import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatsCard } from "@/components/stats-card";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  Eye,
  Plus,
  ExternalLink,
  TrendingUp
} from "lucide-react";
import type { ArticleWithDetails } from "@shared/schema";

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: myArticles, isLoading: articlesLoading } = useQuery<ArticleWithDetails[]>({
    queryKey: ["/api/articles/my"],
    enabled: isAuthenticated,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Yuklanmoqda...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-16 px-4 max-w-lg mx-auto text-center">
        <Card>
          <CardContent className="py-12">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Tizimga kiring</h2>
            <p className="text-muted-foreground mb-6">
              Dashboardni ko'rish uchun tizimga kirishingiz kerak
            </p>
            <Button asChild data-testid="button-login-to-dashboard">
              <a href="/api/login">Tizimga kirish</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = {
    total: myArticles?.length || 0,
    underReview: myArticles?.filter(a => a.status === "under_review").length || 0,
    published: myArticles?.filter(a => a.status === "published").length || 0,
    totalViews: myArticles?.reduce((acc, a) => acc + (a.viewsCount || 0), 0) || 0,
  };

  const submittedArticles = myArticles?.filter(a => a.status === "submitted") || [];
  const inProgressArticles = myArticles?.filter(a => ["under_review", "revision_required"].includes(a.status)) || [];
  const completedArticles = myArticles?.filter(a => ["accepted", "rejected", "published"].includes(a.status)) || [];

  const formatDate = (date: Date | string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("uz-UZ", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Xush kelibsiz, {user?.firstName || "Foydalanuvchi"}!
          </p>
        </div>
        <Link href="/submit">
          <Button className="gap-2" data-testid="button-new-article">
            <Plus className="h-4 w-4" />
            Yangi maqola
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Jami maqolalar"
          value={stats.total}
          icon={FileText}
        />
        <StatsCard
          title="Ko'rib chiqilmoqda"
          value={stats.underReview}
          icon={Clock}
        />
        <StatsCard
          title="Nashr qilindi"
          value={stats.published}
          icon={CheckCircle}
        />
        <StatsCard
          title="Jami ko'rishlar"
          value={stats.totalViews}
          icon={TrendingUp}
        />
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">
            Barchasi ({myArticles?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="submitted" data-testid="tab-submitted">
            Yuborilgan ({submittedArticles.length})
          </TabsTrigger>
          <TabsTrigger value="in-progress" data-testid="tab-in-progress">
            Jarayonda ({inProgressArticles.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">
            Yakunlangan ({completedArticles.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <ArticlesTable 
            articles={myArticles || []} 
            isLoading={articlesLoading}
            formatDate={formatDate}
          />
        </TabsContent>

        <TabsContent value="submitted">
          <ArticlesTable 
            articles={submittedArticles} 
            isLoading={articlesLoading}
            formatDate={formatDate}
          />
        </TabsContent>

        <TabsContent value="in-progress">
          <ArticlesTable 
            articles={inProgressArticles} 
            isLoading={articlesLoading}
            formatDate={formatDate}
          />
        </TabsContent>

        <TabsContent value="completed">
          <ArticlesTable 
            articles={completedArticles} 
            isLoading={articlesLoading}
            formatDate={formatDate}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ArticlesTable({ 
  articles, 
  isLoading,
  formatDate 
}: { 
  articles: ArticleWithDetails[];
  isLoading: boolean;
  formatDate: (date: Date | string | null) => string;
}) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (articles.length === 0) {
    return (
      <Card>
        <CardContent>
          <EmptyState 
            type="articles"
            title="Maqola topilmadi"
            description="Bu toifada hali maqola yo'q"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Sarlavha</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Yuborilgan</TableHead>
              <TableHead className="text-right">Ko'rishlar</TableHead>
              <TableHead className="text-right">Harakatlar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.map((article) => (
              <TableRow key={article.id} data-testid={`row-article-${article.id}`}>
                <TableCell>
                  <div>
                    <p className="font-medium line-clamp-1">{article.title}</p>
                    {article.category && (
                      <p className="text-xs text-muted-foreground">
                        {article.category.name}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge status={article.status} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(article.submissionDate)}
                </TableCell>
                <TableCell className="text-right">
                  <span className="flex items-center justify-end gap-1 text-sm text-muted-foreground">
                    <Eye className="h-3 w-3" />
                    {article.viewsCount || 0}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/article/${article.id}`}>
                    <Button variant="ghost" size="icon" data-testid={`button-view-${article.id}`}>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
