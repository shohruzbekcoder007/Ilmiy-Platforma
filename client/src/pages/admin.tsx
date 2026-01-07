import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { FileText, Check, X, Eye, Clock, LogOut, AlertCircle, Users, Ban, UserCheck } from "lucide-react";
import type { ArticleWithDetails, ArticleStatus, User } from "@shared/schema";

const statusLabels: Record<ArticleStatus, string> = {
  submitted: "Yuborilgan",
  under_review: "Ko'rib chiqilmoqda",
  revision_required: "Tahrirlash kerak",
  accepted: "Qabul qilingan",
  rejected: "Rad etilgan",
  published: "Nashr qilingan",
};

const statusColors: Record<ArticleStatus, string> = {
  submitted: "bg-blue-500/10 text-blue-600",
  under_review: "bg-yellow-500/10 text-yellow-600",
  revision_required: "bg-orange-500/10 text-orange-600",
  accepted: "bg-green-500/10 text-green-600",
  rejected: "bg-red-500/10 text-red-600",
  published: "bg-emerald-500/10 text-emerald-600",
};

interface AuthUser {
  id: string;
  email: string;
  isAdmin: boolean;
}

interface UserListItem {
  id: string;
  email: string | null;
  fullName: string | null;
  isBlocked: boolean | null;
  createdAt: Date | null;
}

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading: userLoading } = useQuery<AuthUser>({
    queryKey: ["/api/auth/user"],
  });

  const { data: articles, isLoading: articlesLoading } = useQuery<ArticleWithDetails[]>({
    queryKey: ["/api/articles/all"],
    enabled: !!user?.isAdmin,
  });

  const { data: users, isLoading: usersLoading } = useQuery<UserListItem[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user?.isAdmin,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ArticleStatus }) => {
      const res = await apiRequest("PATCH", `/api/articles/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "Muvaffaqiyatli",
        description: "Maqola holati yangilandi",
      });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Holatni yangilashda xatolik yuz berdi",
        variant: "destructive",
      });
    },
  });

  const blockUserMutation = useMutation({
    mutationFn: async ({ id, isBlocked }: { id: string; isBlocked: boolean }) => {
      const res = await apiRequest("PATCH", `/api/admin/users/${id}/block`, { isBlocked });
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Muvaffaqiyatli",
        description: variables.isBlocked ? "Foydalanuvchi bloklandi" : "Foydalanuvchi blokdan chiqarildi",
      });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Foydalanuvchini bloklashda xatolik yuz berdi",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
  });

  if (userLoading) {
    return (
      <div className="container py-8 px-4 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user?.isAdmin) {
    return (
      <div className="container py-8 px-4 max-w-7xl mx-auto">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Ruxsat yo'q</h2>
            <p className="text-muted-foreground mb-4">
              Bu sahifa faqat admin uchun mavjud
            </p>
            <Button onClick={() => setLocation("/adminlogin")} data-testid="button-go-login">
              Admin sifatida kirish
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const submittedArticles = articles?.filter(a => a.status === "submitted") || [];
  const publishedArticles = articles?.filter(a => a.status === "published") || [];
  const otherArticles = articles?.filter(a => !["submitted", "published"].includes(a.status)) || [];
  const activeUsers = users?.filter(u => !u.isBlocked) || [];
  const blockedUsers = users?.filter(u => u.isBlocked) || [];

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold mb-2">Admin Panel</h1>
          <p className="text-muted-foreground">
            Maqolalar va foydalanuvchilarni boshqaring
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => logoutMutation.mutate()}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Chiqish
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Yangi maqolalar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{submittedArticles.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Nashr qilingan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{publishedArticles.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Foydalanuvchilar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{users?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Bloklangan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{blockedUsers.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="articles" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="articles" data-testid="tab-articles">
            <FileText className="h-4 w-4 mr-2" />
            Maqolalar
          </TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">
            <Users className="h-4 w-4 mr-2" />
            Foydalanuvchilar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="articles">
          {submittedArticles.length > 0 && (
            <div className="mb-8">
              <h2 className="font-serif text-xl font-semibold mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Kutilayotgan maqolalar
              </h2>
              <div className="space-y-4">
                {submittedArticles.map((article) => (
                  <ArticleRow
                    key={article.id}
                    article={article}
                    onPublish={() => updateStatusMutation.mutate({ id: article.id, status: "published" })}
                    onReject={() => updateStatusMutation.mutate({ id: article.id, status: "rejected" })}
                    isPending={updateStatusMutation.isPending}
                  />
                ))}
              </div>
            </div>
          )}

          {otherArticles.length > 0 && (
            <div className="mb-8">
              <h2 className="font-serif text-xl font-semibold mb-4">Boshqa maqolalar</h2>
              <div className="space-y-4">
                {otherArticles.map((article) => (
                  <ArticleRow
                    key={article.id}
                    article={article}
                    onPublish={() => updateStatusMutation.mutate({ id: article.id, status: "published" })}
                    onReject={() => updateStatusMutation.mutate({ id: article.id, status: "rejected" })}
                    isPending={updateStatusMutation.isPending}
                  />
                ))}
              </div>
            </div>
          )}

          {publishedArticles.length > 0 && (
            <div>
              <h2 className="font-serif text-xl font-semibold mb-4 flex items-center gap-2">
                <Check className="h-5 w-5" />
                Nashr qilingan maqolalar
              </h2>
              <div className="space-y-4">
                {publishedArticles.map((article) => (
                  <ArticleRow
                    key={article.id}
                    article={article}
                    showActions={false}
                    isPending={false}
                  />
                ))}
              </div>
            </div>
          )}

          {articlesLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          )}

          {!articlesLoading && articles?.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Hozircha maqolalar yo'q</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="users">
          {usersLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : users && users.length > 0 ? (
            <div className="space-y-4">
              {users.map((u) => (
                <Card key={u.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                          <Users className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">{u.fullName || "Ism ko'rsatilmagan"}</p>
                          <p className="text-sm text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {u.isBlocked && (
                          <Badge variant="destructive">Bloklangan</Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {u.createdAt && format(new Date(u.createdAt), "dd.MM.yyyy")}
                        </span>
                        {u.isBlocked ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => blockUserMutation.mutate({ id: u.id, isBlocked: false })}
                            disabled={blockUserMutation.isPending}
                            data-testid={`button-unblock-${u.id}`}
                          >
                            <UserCheck className="h-4 w-4 mr-1" />
                            Blokdan chiqarish
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => blockUserMutation.mutate({ id: u.id, isBlocked: true })}
                            disabled={blockUserMutation.isPending}
                            data-testid={`button-block-${u.id}`}
                          >
                            <Ban className="h-4 w-4 mr-1" />
                            Bloklash
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Hozircha foydalanuvchilar yo'q</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface ArticleRowProps {
  article: ArticleWithDetails;
  onPublish?: () => void;
  onReject?: () => void;
  showActions?: boolean;
  isPending: boolean;
}

function ArticleRow({ article, onPublish, onReject, showActions = true, isPending }: ArticleRowProps) {
  const [, setLocation] = useLocation();

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-muted-foreground mt-1 shrink-0" />
              <div className="min-w-0">
                <h3 className="font-semibold truncate">{article.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {article.authors?.map(a => a.authorName).join(", ") || "Noma'lum muallif"}
                </p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge className={statusColors[article.status]} variant="secondary">
                    {statusLabels[article.status]}
                  </Badge>
                  {article.category && (
                    <Badge variant="outline">{article.category.name}</Badge>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {article.submissionDate && format(new Date(article.submissionDate), "dd.MM.yyyy")}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setLocation(`/article/${article.id}`)}
              data-testid={`button-view-${article.id}`}
            >
              <Eye className="h-4 w-4 mr-1" />
              Ko'rish
            </Button>
            {showActions && article.status !== "published" && (
              <>
                <Button
                  size="sm"
                  onClick={onPublish}
                  disabled={isPending}
                  data-testid={`button-publish-${article.id}`}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Nashr qilish
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={onReject}
                  disabled={isPending}
                  data-testid={`button-reject-${article.id}`}
                >
                  <X className="h-4 w-4 mr-1" />
                  Rad etish
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
