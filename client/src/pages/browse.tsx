import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Search, Filter, SlidersHorizontal, FolderOpen, FileText, BookOpen, Calendar } from "lucide-react";
import { format } from "date-fns";
import type { ArticleWithDetails, Category, CollectionWithArticles } from "@shared/schema";

export default function BrowsePage() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState("newest");

  const { data: collections, isLoading: collectionsLoading } = useQuery<CollectionWithArticles[]>({
    queryKey: ["/api/collections"],
  });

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
        <h1 className="font-serif text-3xl font-bold mb-2">Ilmiy nashrlar</h1>
        <p className="text-muted-foreground">
          Nashr qilingan to'plamlar va maqolalarni ko'ring
        </p>
      </div>

      <Tabs defaultValue="collections" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="collections" data-testid="tab-collections">
            <FolderOpen className="h-4 w-4 mr-2" />
            To'plamlar
          </TabsTrigger>
          <TabsTrigger value="articles" data-testid="tab-articles">
            <FileText className="h-4 w-4 mr-2" />
            Maqolalar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="collections">
          {collectionsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[200px] w-full" />
              ))}
            </div>
          ) : collections && collections.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                {collections.length} ta to'plam mavjud
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {collections.map((collection) => (
                  <CollectionCard 
                    key={collection.id} 
                    collection={collection} 
                    onClick={() => setLocation(`/collection/${collection.id}`)}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState 
              type="search" 
              title="To'plam topilmadi"
              description="Hozircha nashr qilingan to'plamlar mavjud emas."
            />
          )}
        </TabsContent>

        <TabsContent value="articles">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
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
                <Skeleton key={i} className="h-[200px] w-full" />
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
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface CollectionCardProps {
  collection: CollectionWithArticles;
  onClick: () => void;
}

function CollectionCard({ collection, onClick }: CollectionCardProps) {
  return (
    <Card className="hover-elevate cursor-pointer" onClick={onClick} data-testid={`card-collection-${collection.id}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 shrink-0">
            <BookOpen className="h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg line-clamp-2">{collection.title}</CardTitle>
            {collection.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {collection.description}
              </p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 flex-wrap">
          {collection.volume && (
            <Badge variant="outline">Tom {collection.volume}</Badge>
          )}
          {collection.issue && (
            <Badge variant="outline">Son {collection.issue}</Badge>
          )}
          <Badge variant="secondary">
            <FileText className="h-3 w-3 mr-1" />
            {collection.articleCount || 0} maqola
          </Badge>
        </div>
        {collection.publicationDate && (
          <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {format(new Date(collection.publicationDate), "dd.MM.yyyy")}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
