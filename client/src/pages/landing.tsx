import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { 
  Search, 
  FileText, 
  Users, 
  Building2, 
  ArrowRight,
  BookOpen,
  CheckCircle,
  Globe
} from "lucide-react";

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <section className="relative min-h-[70vh] flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container relative z-10 px-4 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Ilmiy Maqolalar
              <span className="block text-primary mt-2">Nashr Qilish Platformasi</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              O'zbekiston olimlari uchun ilmiy tadqiqotlarni nashr etish, 
              ko'rib chiqish va tarqatish platformasi. Dunyo miqyosida bilim almashish.
            </p>
            
            <div className="max-w-xl mx-auto mb-12">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  type="search"
                  placeholder="Maqola, muallif yoki kalit so'z qidiring..."
                  className="w-full h-12 pl-12 pr-4 text-base rounded-full border-2 focus:border-primary"
                  data-testid="input-hero-search"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link href="/submit">
                    <Button size="lg" className="gap-2" data-testid="button-submit-article">
                      <FileText className="h-5 w-5" />
                      Maqola yuklash
                    </Button>
                  </Link>
                  <Link href="/browse">
                    <Button size="lg" variant="outline" className="gap-2" data-testid="button-browse">
                      <BookOpen className="h-5 w-5" />
                      Maqolalarni ko'rish
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Button size="lg" className="gap-2" asChild data-testid="button-get-started">
                    <a href="/api/login">
                      Boshlash
                      <ArrowRight className="h-5 w-5" />
                    </a>
                  </Button>
                  <Link href="/browse">
                    <Button size="lg" variant="outline" className="gap-2" data-testid="button-explore">
                      <BookOpen className="h-5 w-5" />
                      Maqolalarni ko'rish
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-card">
        <div className="container px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center" data-testid="stat-publications">
              <p className="text-3xl md:text-4xl font-bold text-primary">500+</p>
              <p className="text-sm text-muted-foreground mt-1">Nashr qilingan maqolalar</p>
            </div>
            <div className="text-center" data-testid="stat-researchers">
              <p className="text-3xl md:text-4xl font-bold text-primary">200+</p>
              <p className="text-sm text-muted-foreground mt-1">Tadqiqotchilar</p>
            </div>
            <div className="text-center" data-testid="stat-institutions">
              <p className="text-3xl md:text-4xl font-bold text-primary">50+</p>
              <p className="text-sm text-muted-foreground mt-1">Ilmiy muassasalar</p>
            </div>
            <div className="text-center" data-testid="stat-categories">
              <p className="text-3xl md:text-4xl font-bold text-primary">25+</p>
              <p className="text-sm text-muted-foreground mt-1">Ilmiy yo'nalishlar</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Platformamiz afzalliklari
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Ilmiy ishlaringizni dunyoga taqdim etish uchun zamonaviy va ishonchli platforma
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="text-center" data-testid="feature-peer-review">
              <CardContent className="p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Peer Review</h3>
                <p className="text-sm text-muted-foreground">
                  Ikki tomonlama ko'r ko'rib chiqish tizimi orqali maqolalar sifatini ta'minlash
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="feature-doi">
              <CardContent className="p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
                  <Globe className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">DOI raqamlari</h3>
                <p className="text-sm text-muted-foreground">
                  Har bir maqolaga noyob raqamli identifikator beriladi
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="feature-tracking">
              <CardContent className="p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
                  <CheckCircle className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Status kuzatuv</h3>
                <p className="text-sm text-muted-foreground">
                  Maqolangiz holatini real vaqtda kuzatib boring
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 bg-card">
        <div className="container px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Ilmiy yo'nalishlar
            </h2>
            <p className="text-muted-foreground">
              Turli sohalardagi ilmiy maqolalarni toping
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              "Fizika", "Matematika", "Kimyo", "Biologiya",
              "Tibbiyot", "Informatika", "Iqtisodiyot", "Huquqshunoslik"
            ].map((category) => (
              <Link key={category} href={`/browse?category=${category.toLowerCase()}`}>
                <Card className="hover-elevate cursor-pointer" data-testid={`category-${category.toLowerCase()}`}>
                  <CardContent className="p-4 text-center">
                    <p className="font-medium">{category}</p>
                    <p className="text-xs text-muted-foreground mt-1">25+ maqola</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Ilmiy jamoaga qo'shiling
            </h2>
            <p className="text-muted-foreground mb-8">
              Tadqiqotlaringizni boshqalar bilan baham ko'ring va global ilmiy hamjamiyatning bir qismiga aylaning
            </p>
            {!isAuthenticated && (
              <Button size="lg" asChild data-testid="button-cta-register">
                <a href="/api/login">
                  Ro'yxatdan o'tish
                  <ArrowRight className="h-5 w-5 ml-2" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>

      <footer className="py-8 border-t">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-sm">
                IM
              </div>
              <span className="font-semibold">Ilmiy Maqolalar</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2024 Ilmiy Maqolalar Platformasi. Barcha huquqlar himoyalangan.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
