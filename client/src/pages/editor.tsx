import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatsCard } from "@/components/stats-card";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle,
  Search,
  MoreHorizontal,
  Eye,
  UserPlus,
  Check,
  X,
  Send
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ArticleWithDetails, ArticleStatus } from "@shared/schema";

export default function EditorPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: articles, isLoading: articlesLoading } = useQuery<ArticleWithDetails[]>({
    queryKey: ["/api/articles/all"],
    enabled: isAuthenticated,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ articleId, status }: { articleId: string; status: ArticleStatus }) => {
      return apiRequest("PATCH", `/api/articles/${articleId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Muvaffaqiyatli",
        description: "Maqola holati yangilandi",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Holatni yangilashda xatolik yuz berdi",
        variant: "destructive",
      });
    },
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
              Tahririyat panelini ko'rish uchun tizimga kirishingiz kerak
            </p>
            <Button asChild data-testid="button-login-to-editor">
              <a href="/api/login">Tizimga kirish</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = {
    total: articles?.length || 0,
    submitted: articles?.filter(a => a.status === "submitted").length || 0,
    underReview: articles?.filter(a => a.status === "under_review").length || 0,
    published: articles?.filter(a => a.status === "published").length || 0,
  };

  const filteredArticles = articles?.filter(article => {
    const matchesSearch = !searchQuery || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || article.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (date: Date | string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("uz-UZ", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleStatusChange = (articleId: string, status: ArticleStatus) => {
    updateStatusMutation.mutate({ articleId, status });
  };

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2">Tahririyat paneli</h1>
        <p className="text-muted-foreground">
          Barcha maqolalarni boshqaring va holatlrini yangilang
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Jami maqolalar"
          value={stats.total}
          icon={FileText}
        />
        <StatsCard
          title="Yangi yuborilgan"
          value={stats.submitted}
          icon={Send}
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
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle>Maqolalar ro'yxati</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Qidirish..."
                  className="pl-9 w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-editor"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Barcha statuslar</SelectItem>
                  <SelectItem value="submitted">Yuborilgan</SelectItem>
                  <SelectItem value="under_review">Ko'rib chiqilmoqda</SelectItem>
                  <SelectItem value="revision_required">Tuzatish kerak</SelectItem>
                  <SelectItem value="accepted">Qabul qilindi</SelectItem>
                  <SelectItem value="rejected">Rad etildi</SelectItem>
                  <SelectItem value="published">Nashr qilindi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {articlesLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredArticles && filteredArticles.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[35%]">Sarlavha</TableHead>
                  <TableHead>Kategoriya</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Yuborilgan</TableHead>
                  <TableHead className="text-right">Harakatlar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredArticles.map((article) => (
                  <TableRow key={article.id} data-testid={`row-editor-article-${article.id}`}>
                    <TableCell>
                      <p className="font-medium line-clamp-1">{article.title}</p>
                    </TableCell>
                    <TableCell>
                      {article.category ? (
                        <Badge variant="outline">{article.category.name}</Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={article.status} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(article.submissionDate)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`button-actions-${article.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/article/${article.id}`} className="flex items-center gap-2">
                              <Eye className="h-4 w-4" />
                              Ko'rish
                            </Link>
                          </DropdownMenuItem>
                          {article.status === "submitted" && (
                            <>
                              <DropdownMenuItem 
                                onClick={() => handleStatusChange(article.id, "under_review")}
                                className="flex items-center gap-2"
                              >
                                <UserPlus className="h-4 w-4" />
                                Ko'rib chiqishga yuborish
                              </DropdownMenuItem>
                            </>
                          )}
                          {article.status === "accepted" && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(article.id, "published")}
                              className="flex items-center gap-2"
                            >
                              <Check className="h-4 w-4" />
                              Nashr qilish
                            </DropdownMenuItem>
                          )}
                          {!["rejected", "published"].includes(article.status) && (
                            <>
                              <DropdownMenuItem 
                                onClick={() => handleStatusChange(article.id, "accepted")}
                                className="flex items-center gap-2 text-green-600"
                              >
                                <CheckCircle className="h-4 w-4" />
                                Qabul qilish
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleStatusChange(article.id, "rejected")}
                                className="flex items-center gap-2 text-destructive"
                              >
                                <XCircle className="h-4 w-4" />
                                Rad etish
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              Maqola topilmadi
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
