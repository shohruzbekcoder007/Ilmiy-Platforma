import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { ArticleCard } from "@/components/article-card";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, SlidersHorizontal } from "lucide-react";
import type { ArticleWithDetails, Category } from "@shared/schema";

export default function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState("newest");

  const { data: articles, isLoading: articlesLoading } = useQuery<ArticleWithDetails[]>({
    queryKey: ["/api/articles"],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const filteredArticles = articles?.filter(article => {
    const matchesSearch = !searchQuery || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.keywords?.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = categoryFilter === "all" || article.categoryId === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const sortedArticles = filteredArticles?.sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.submissionDate || 0).getTime() - new Date(a.submissionDate || 0).getTime();
      case "oldest":
        return new Date(a.submissionDate || 0).getTime() - new Date(b.submissionDate || 0).getTime();
      case "popular":
        return (b.viewsCount || 0) - (a.viewsCount || 0);
      default:
        return 0;
    }
  });

  return (
    <div className="container py-8 px-4 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2">Maqolalar</h1>
        <p className="text-muted-foreground">
          Nashr qilingan ilmiy maqolalarni ko'ring va o'qing
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Maqola, muallif yoki kalit so'z qidiring..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-articles"
          />
        </div>

        <div className="flex gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-category">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Kategoriya" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Barcha kategoriyalar</SelectItem>
              {categories?.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[160px]" data-testid="select-sort">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Saralash" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Eng yangi</SelectItem>
              <SelectItem value="oldest">Eng eski</SelectItem>
              <SelectItem value="popular">Mashhur</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {articlesLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-[200px] w-full" />
            </div>
          ))}
        </div>
      ) : sortedArticles && sortedArticles.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {sortedArticles.length} ta maqola topildi
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </>
      ) : (
        <EmptyState 
          type="search" 
          title="Maqola topilmadi"
          description="Qidiruv so'rovingiz bo'yicha natija topilmadi. Boshqa kalit so'zlar bilan sinab ko'ring."
        />
      )}
    </div>
  );
}
