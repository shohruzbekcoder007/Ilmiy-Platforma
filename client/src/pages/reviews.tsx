import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { StatsCard } from "@/components/stats-card";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  ClipboardCheck, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  FileText,
  Calendar,
  User
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Review, ArticleWithDetails } from "@shared/schema";

interface ReviewWithArticle extends Review {
  article?: ArticleWithDetails;
}

export default function ReviewsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedReview, setSelectedReview] = useState<ReviewWithArticle | null>(null);
  const [reviewForm, setReviewForm] = useState({
    ratingOriginality: 3,
    ratingMethodology: 3,
    ratingSignificance: 3,
    comments: "",
    recommendation: "revise" as "accept" | "revise" | "reject",
  });

  const { data: pendingReviews, isLoading: reviewsLoading } = useQuery<ReviewWithArticle[]>({
    queryKey: ["/api/reviews/pending"],
    enabled: isAuthenticated,
  });

  const { data: completedReviews } = useQuery<ReviewWithArticle[]>({
    queryKey: ["/api/reviews/completed"],
    enabled: isAuthenticated,
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (data: { reviewId: string; form: typeof reviewForm }) => {
      return apiRequest("PUT", `/api/reviews/${data.reviewId}`, {
        ...data.form,
        isCompleted: true,
      });
    },
    onSuccess: () => {
      toast({
        title: "Muvaffaqiyatli",
        description: "Taqriz muvaffaqiyatli yuborildi",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      setSelectedReview(null);
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Taqriz yuborishda xatolik yuz berdi",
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
            <ClipboardCheck className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Tizimga kiring</h2>
            <p className="text-muted-foreground mb-6">
              Ko'rib chiqish sahifasini ko'rish uchun tizimga kirishingiz kerak
            </p>
            <Button asChild data-testid="button-login-to-reviews">
              <a href="/api/login">Tizimga kirish</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = {
    pending: pendingReviews?.length || 0,
    completed: completedReviews?.length || 0,
    urgent: pendingReviews?.filter(r => {
      if (!r.deadline) return false;
      const daysLeft = Math.ceil((new Date(r.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysLeft <= 3;
    }).length || 0,
  };

  const getDaysLeft = (deadline: Date | string | null) => {
    if (!deadline) return null;
    const days = Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const handleSubmitReview = () => {
    if (!selectedReview) return;
    submitReviewMutation.mutate({
      reviewId: selectedReview.id,
      form: reviewForm,
    });
  };

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2">Taqrizlar</h1>
        <p className="text-muted-foreground">
          Sizga tayinlangan maqolalarni ko'rib chiqing
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatsCard
          title="Kutilayotgan"
          value={stats.pending}
          icon={Clock}
        />
        <StatsCard
          title="Shoshilinch"
          value={stats.urgent}
          icon={AlertTriangle}
        />
        <StatsCard
          title="Bajarilgan"
          value={stats.completed}
          icon={CheckCircle}
        />
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Kutilayotgan taqrizlar</h2>
          
          {reviewsLoading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          ) : pendingReviews && pendingReviews.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {pendingReviews.map((review) => {
                const daysLeft = getDaysLeft(review.deadline);
                const isUrgent = daysLeft !== null && daysLeft <= 3;
                
                return (
                  <Card 
                    key={review.id} 
                    className={isUrgent ? "border-destructive" : ""}
                    data-testid={`card-review-${review.id}`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg line-clamp-2">
                          {review.article?.title || "Maqola sarlavhasi"}
                        </CardTitle>
                        {isUrgent && (
                          <Badge variant="destructive" className="shrink-0">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Shoshilinch
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {review.deadline && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              Muddat
                            </span>
                            <span className={isUrgent ? "text-destructive font-medium" : ""}>
                              {daysLeft !== null && daysLeft > 0 
                                ? `${daysLeft} kun qoldi`
                                : daysLeft === 0 
                                ? "Bugun"
                                : "Muddati o'tgan"
                              }
                            </span>
                          </div>
                          <Progress 
                            value={Math.max(0, Math.min(100, (daysLeft || 0) / 14 * 100))} 
                            className={isUrgent ? "bg-destructive/20" : ""}
                          />
                        </div>
                      )}
                      
                      <Button 
                        className="w-full"
                        onClick={() => setSelectedReview(review)}
                        data-testid={`button-review-${review.id}`}
                      >
                        Taqriz yozish
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent>
                <EmptyState 
                  type="reviews"
                  title="Kutilayotgan taqriz yo'q"
                  description="Hozircha sizga tayinlangan maqolalar mavjud emas"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={!!selectedReview} onOpenChange={(open) => !open && setSelectedReview(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Taqriz yozish</DialogTitle>
            <DialogDescription>
              {selectedReview?.article?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Originallik</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Tadqiqot yangiligi va originalligini baholang
                </p>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[reviewForm.ratingOriginality]}
                    onValueChange={([value]) => setReviewForm(prev => ({ ...prev, ratingOriginality: value }))}
                    min={1}
                    max={5}
                    step={1}
                    className="flex-1"
                    data-testid="slider-originality"
                  />
                  <Badge variant="secondary">{reviewForm.ratingOriginality}/5</Badge>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Metodologiya</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Tadqiqot usullarining to'g'riligini baholang
                </p>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[reviewForm.ratingMethodology]}
                    onValueChange={([value]) => setReviewForm(prev => ({ ...prev, ratingMethodology: value }))}
                    min={1}
                    max={5}
                    step={1}
                    className="flex-1"
                    data-testid="slider-methodology"
                  />
                  <Badge variant="secondary">{reviewForm.ratingMethodology}/5</Badge>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Ahamiyati</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Ilmiy ahamiyat va qo'shimcha qiymatini baholang
                </p>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[reviewForm.ratingSignificance]}
                    onValueChange={([value]) => setReviewForm(prev => ({ ...prev, ratingSignificance: value }))}
                    min={1}
                    max={5}
                    step={1}
                    className="flex-1"
                    data-testid="slider-significance"
                  />
                  <Badge variant="secondary">{reviewForm.ratingSignificance}/5</Badge>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="comments" className="text-sm font-medium">Sharhlar va tavsiyalar</Label>
              <Textarea
                id="comments"
                placeholder="Maqola bo'yicha batafsil sharh va tavsiyalaringizni yozing..."
                className="mt-2 min-h-[150px]"
                value={reviewForm.comments}
                onChange={(e) => setReviewForm(prev => ({ ...prev, comments: e.target.value }))}
                data-testid="textarea-comments"
              />
            </div>

            <div>
              <Label className="text-sm font-medium">Tavsiya</Label>
              <RadioGroup
                value={reviewForm.recommendation}
                onValueChange={(value) => setReviewForm(prev => ({ ...prev, recommendation: value as any }))}
                className="mt-2 space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="accept" id="accept" data-testid="radio-accept" />
                  <Label htmlFor="accept" className="font-normal cursor-pointer">
                    Qabul qilish
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="revise" id="revise" data-testid="radio-revise" />
                  <Label htmlFor="revise" className="font-normal cursor-pointer">
                    Tuzatish talab qilinadi
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="reject" id="reject" data-testid="radio-reject" />
                  <Label htmlFor="reject" className="font-normal cursor-pointer">
                    Rad etish
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setSelectedReview(null)}
              data-testid="button-cancel-review"
            >
              Bekor qilish
            </Button>
            <Button 
              onClick={handleSubmitReview}
              disabled={submitReviewMutation.isPending}
              data-testid="button-submit-review"
            >
              {submitReviewMutation.isPending ? "Yuklanmoqda..." : "Taqrizni yuborish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
