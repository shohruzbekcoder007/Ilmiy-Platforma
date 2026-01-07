import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, 
  Users, 
  Upload, 
  CheckCircle, 
  X, 
  Plus,
  ArrowLeft,
  ArrowRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { queryClient } from "@/lib/queryClient";
import type { Category } from "@shared/schema";

const articleSchema = z.object({
  title: z.string().min(10, "Sarlavha kamida 10 ta belgidan iborat bo'lishi kerak"),
  abstract: z.string().min(100, "Annotatsiya kamida 100 ta belgidan iborat bo'lishi kerak"),
  keywords: z.string().min(1, "Kamida bitta kalit so'z kiriting"),
  categoryId: z.string().min(1, "Kategoriyani tanlang"),
  authors: z.array(z.object({
    authorName: z.string().min(2, "Muallif ismini kiriting"),
    authorEmail: z.string().email("To'g'ri email kiriting").optional().or(z.literal("")),
    authorAffiliation: z.string().optional(),
    isCorresponding: z.boolean().default(false),
  })).min(1, "Kamida bitta muallif kiritilishi kerak"),
});

type ArticleFormData = z.infer<typeof articleSchema>;

const steps = [
  { id: 1, title: "Maqola ma'lumotlari", icon: FileText },
  { id: 2, title: "Mualliflar", icon: Users },
  { id: 3, title: "Fayl yuklash", icon: Upload },
  { id: 4, title: "Tasdiqlash", icon: CheckCircle },
];

export default function SubmitPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const form = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: "",
      abstract: "",
      keywords: "",
      categoryId: "",
      authors: [
        { authorName: "", authorEmail: "", authorAffiliation: "", isCorresponding: true }
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "authors",
  });

  const submitMutation = useMutation({
    mutationFn: async (data: ArticleFormData) => {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("abstract", data.abstract);
      formData.append("keywords", JSON.stringify(data.keywords.split(",").map(k => k.trim())));
      formData.append("categoryId", data.categoryId);
      formData.append("authors", JSON.stringify(data.authors));
      if (uploadedFile) {
        formData.append("file", uploadedFile);
      }
      
      const response = await fetch("/api/articles", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Maqola yuklashda xatolik yuz berdi");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Muvaffaqiyatli",
        description: "Maqolangiz muvaffaqiyatli yuborildi! Admin tekshiruvidan so'ng nashr qilinadi.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      navigate("/browse");
    },
    onError: (error) => {
      toast({
        title: "Xatolik",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const progress = (currentStep / steps.length) * 100;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Yuklanmoqda...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container py-16 px-4 max-w-lg mx-auto text-center">
        <Card>
          <CardContent className="py-12">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Tizimga kiring</h2>
            <p className="text-muted-foreground mb-6">
              Maqola yuklash uchun ro'yxatdan o'ting yoki tizimga kiring
            </p>
            <Button onClick={() => navigate("/auth")} data-testid="button-login-to-submit">
              Kirish / Ro'yxatdan o'tish
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleNext = async () => {
    if (currentStep === 1) {
      const isValid = await form.trigger(["title", "abstract", "keywords", "categoryId"]);
      if (!isValid) return;
    } else if (currentStep === 2) {
      const isValid = await form.trigger("authors");
      if (!isValid) return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, steps.length));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = form.handleSubmit((data) => {
    submitMutation.mutate(data);
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Xatolik",
          description: "Fayl hajmi 10MB dan oshmasligi kerak",
          variant: "destructive",
        });
        return;
      }
      setUploadedFile(file);
    }
  };

  return (
    <div className="container py-8 px-4 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2">Maqola yuklash</h1>
        <p className="text-muted-foreground">
          Ilmiy maqolangizni platformaga yuklang
        </p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {steps.map((step, idx) => (
            <div key={step.id} className="flex items-center">
              <div 
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                  currentStep >= step.id 
                    ? "bg-primary border-primary text-primary-foreground" 
                    : "border-muted-foreground/30 text-muted-foreground"
                }`}
              >
                <step.icon className="h-5 w-5" />
              </div>
              {idx < steps.length - 1 && (
                <div 
                  className={`h-0.5 w-12 md:w-24 mx-2 ${
                    currentStep > step.id ? "bg-primary" : "bg-muted"
                  }`} 
                />
              )}
            </div>
          ))}
        </div>
        <Progress value={progress} className="h-2" />
        <p className="text-sm text-muted-foreground mt-2 text-center">
          Qadam {currentStep} / {steps.length}: {steps[currentStep - 1].title}
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={handleSubmit}>
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Maqola ma'lumotlari</CardTitle>
                <CardDescription>
                  Maqolangiz haqida asosiy ma'lumotlarni kiriting
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sarlavha</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Maqola sarlavhasini kiriting" 
                          {...field} 
                          data-testid="input-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="abstract"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Annotatsiya</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Maqola haqida qisqacha ma'lumot..."
                          className="min-h-[150px]"
                          {...field} 
                          data-testid="input-abstract"
                        />
                      </FormControl>
                      <FormDescription>Kamida 100 ta belgi</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="keywords"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kalit so'zlar</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="sun'iy intellekt, mashinaviy o'rganish, ..." 
                          {...field} 
                          data-testid="input-keywords"
                        />
                      </FormControl>
                      <FormDescription>Vergul bilan ajrating</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kategoriya</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue placeholder="Kategoriyani tanlang" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories?.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          )}

          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Mualliflar</CardTitle>
                <CardDescription>
                  Maqola mualliflari haqida ma'lumot kiriting
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {fields.map((field, index) => (
                  <div key={field.id} className="space-y-4 p-4 border rounded-lg relative">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{index + 1}-muallif</Badge>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(index)}
                          data-testid={`button-remove-author-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <FormField
                      control={form.control}
                      name={`authors.${index}.authorName`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ism familiya</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="To'liq ism" 
                              {...field} 
                              data-testid={`input-author-name-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`authors.${index}.authorEmail`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input 
                              type="email"
                              placeholder="email@example.com" 
                              {...field} 
                              data-testid={`input-author-email-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`authors.${index}.authorAffiliation`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Muassasa</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Universitet nomi" 
                              {...field} 
                              data-testid={`input-author-affiliation-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`authors.${index}.isCorresponding`}
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid={`checkbox-corresponding-${index}`}
                            />
                          </FormControl>
                          <FormLabel className="!mt-0">Mas'ul muallif</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => append({ authorName: "", authorEmail: "", authorAffiliation: "", isCorresponding: false })}
                  data-testid="button-add-author"
                >
                  <Plus className="h-4 w-4" />
                  Muallif qo'shish
                </Button>
              </CardContent>
            </Card>
          )}

          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Fayl yuklash</CardTitle>
                <CardDescription>
                  Maqolangizni PDF yoki DOCX formatida yuklang
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  {uploadedFile ? (
                    <div className="space-y-4">
                      <FileText className="h-16 w-16 text-primary mx-auto" />
                      <p className="font-medium">{uploadedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setUploadedFile(null)}
                        data-testid="button-remove-file"
                      >
                        Faylni o'chirish
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="h-16 w-16 text-muted-foreground mx-auto" />
                      <div>
                        <p className="font-medium">Faylni bu yerga tashlang</p>
                        <p className="text-sm text-muted-foreground">yoki</p>
                      </div>
                      <Label htmlFor="file-upload">
                        <Input
                          id="file-upload"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="hidden"
                          onChange={handleFileChange}
                          data-testid="input-file"
                        />
                        <Button type="button" variant="outline" asChild>
                          <span>Faylni tanlash</span>
                        </Button>
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        PDF, DOC, DOCX (max 10MB)
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Tasdiqlash</CardTitle>
                <CardDescription>
                  Kiritilgan ma'lumotlarni tekshiring va yuboring
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-muted-foreground">Sarlavha</Label>
                    <p className="font-medium" data-testid="review-title">{form.watch("title")}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Annotatsiya</Label>
                    <p className="text-sm" data-testid="review-abstract">{form.watch("abstract")}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Kalit so'zlar</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {form.watch("keywords").split(",").map((kw, idx) => (
                        <Badge key={idx} variant="secondary">{kw.trim()}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Mualliflar</Label>
                    <div className="space-y-1 mt-1">
                      {form.watch("authors").map((author, idx) => (
                        <p key={idx} className="text-sm">
                          {author.authorName}
                          {author.isCorresponding && " (Mas'ul)"}
                        </p>
                      ))}
                    </div>
                  </div>
                  {uploadedFile && (
                    <div>
                      <Label className="text-muted-foreground">Fayl</Label>
                      <p className="text-sm">{uploadedFile.name}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
              data-testid="button-back"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Orqaga
            </Button>

            {currentStep < steps.length ? (
              <Button type="button" onClick={handleNext} data-testid="button-next">
                Keyingi
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button 
                type="submit" 
                disabled={submitMutation.isPending}
                data-testid="button-submit"
              >
                {submitMutation.isPending ? "Yuklanmoqda..." : "Yuborish"}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
