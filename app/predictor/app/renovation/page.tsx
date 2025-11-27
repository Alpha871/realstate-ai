"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PropertyAnalysis } from "@/lib/utils";
import { URL_API } from "@/lib/constant";
import { History, X } from "lucide-react";

interface StoredAnalysis extends PropertyAnalysis {
  timestamp: string;
  imageData: string;
}

export default function ImageAnalyzer() {
  const [image, setImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<PropertyAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAnalysis, setLastAnalysis] = useState<StoredAnalysis | null>(null);

  // Load last analysis from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lastRenovationAnalysis");
      if (saved) {
        const parsed: StoredAnalysis = JSON.parse(saved);
        setLastAnalysis(parsed);
      }
    } catch (e) {
      console.error("Error loading saved analysis:", e);
    }
  }, []);

  // Save to localStorage whenever analysis changes
  useEffect(() => {
    if (analysis && image) {
      const dataToSave: StoredAnalysis = {
        ...analysis,
        timestamp: new Date().toISOString(),
        imageData: image,
      };
      localStorage.setItem(
        "lastRenovationAnalysis",
        JSON.stringify(dataToSave)
      );
      setLastAnalysis(dataToSave);
    }
  }, [analysis, image]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setError(null);

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;

    setLoading(true);
    setAnalysis(null);
    setError(null);

    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      const response = await fetch(`${URL_API}/analyze-image`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Backend response:", data);

      // Extract from structured response
      const structured = data.structured || data;

      setAnalysis({
        condition: structured.condition || "unknown",
        estimated_cost_eur: structured.estimated_cost_eur || 0,
        priority_repairs: Array.isArray(structured.priority_repairs)
          ? structured.priority_repairs
          : [],
        damages: Array.isArray(structured.damages) ? structured.damages : [],
        timeline_weeks: structured.timeline_weeks || 0,
        raw_text: data.raw_text || undefined,
      });
    } catch (error) {
      console.error("Analysis failed:", error);
      setError(error instanceof Error ? error.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const loadLastAnalysis = () => {
    if (lastAnalysis) {
      setImage(lastAnalysis.imageData);
      setAnalysis({
        condition: lastAnalysis.condition,
        estimated_cost_eur: lastAnalysis.estimated_cost_eur,
        priority_repairs: lastAnalysis.priority_repairs,
        damages: lastAnalysis.damages,
        timeline_weeks: lastAnalysis.timeline_weeks,
        raw_text: lastAnalysis.raw_text,
      });
    }
  };

  const clearHistory = () => {
    localStorage.removeItem("lastRenovationAnalysis");
    setLastAnalysis(null);
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-8 overflow-y-auto">
      {/* History Badge */}
      {lastAnalysis && !analysis && (
        <Card className="bg-blue-500/10 border-blue-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <History className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="font-medium">Previous Analysis Available</p>
                  <p className="text-sm text-muted-foreground">
                    Analyzed on{" "}
                    {new Date(lastAnalysis.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={loadLastAnalysis} variant="outline" size="sm">
                  Load Last Analysis
                </Button>
                <Button onClick={clearHistory} variant="ghost" size="sm">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-1 gap-6">
        {/* Left Side - Upload & Image Preview */}
        <div className="flex flex-col gap-6 w-1/2">
          {/* Upload Card */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>🏠 Renovation Cost Estimator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="flex-1">
                  <Button asChild className="w-full">
                    <span>📷 Upload Property Image</span>
                  </Button>
                </label>

                {image && (
                  <Button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="flex-1 bg-primary hover:bg-primary/90"
                  >
                    {loading ? "🔍 Analyzing..." : "🔎 Analyze Image"}
                  </Button>
                )}
              </div>

              {error && (
                <div className="bg-destructive/10 border border-destructive text-destructive p-3 rounded-lg text-sm">
                  ⚠️ {error}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Image Preview */}
          {image && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>📸 Property Image</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative w-full h-96">
                  <Image
                    src={image}
                    alt="Property"
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Side - Analysis Results */}
        <div className="flex flex-col gap-6 w-1/2">
          {loading && (
            <Card className="bg-card border-border">
              <CardContent className="flex flex-col items-center justify-center h-96 text-muted-foreground">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                <p>Analyzing property image...</p>
              </CardContent>
            </Card>
          )}

          {analysis && !loading && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>📊 Analysis Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">Condition</p>
                    <p className="text-xl font-semibold capitalize">
                      {analysis.condition || "N/A"}
                    </p>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Estimated Cost
                    </p>
                    <p className="text-2xl font-bold text-accent">
                      €{analysis.estimated_cost_eur?.toLocaleString() || "N/A"}
                    </p>
                  </div>
                </div>

                {analysis.damages && analysis.damages.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      🔍 Identified Issues
                    </p>
                    <ul className="list-disc list-inside space-y-1 bg-muted p-3 rounded-lg">
                      {analysis.damages.map((issue: string, i: number) => (
                        <li key={i} className="text-sm">
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.priority_repairs &&
                  analysis.priority_repairs.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">
                        🔧 Priority Repairs
                      </p>
                      <ul className="list-disc list-inside space-y-1 bg-primary/5 p-3 rounded-lg border border-primary/20">
                        {analysis.priority_repairs.map(
                          (repair: string, i: number) => (
                            <li key={i} className="text-sm font-medium">
                              {repair}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}

                {analysis.timeline_weeks > 0 && (
                  <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      ⏱️ Estimated Timeline
                    </p>
                    <p className="font-semibold">
                      {analysis.timeline_weeks} weeks
                    </p>
                  </div>
                )}

                {analysis.raw_text && (
                  <details className="mt-4">
                    <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground">
                      📝 View Raw Analysis
                    </summary>
                    <pre className="mt-2 text-xs bg-muted p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">
                      {analysis.raw_text}
                    </pre>
                  </details>
                )}
              </CardContent>
            </Card>
          )}

          {!analysis && !loading && image && (
            <Card className="bg-card border-border">
              <CardContent className="flex flex-col items-center justify-center h-96 text-muted-foreground">
                <div className="text-6xl mb-4">🔍</div>
                <p>Click &quot;Analyze Image&quot; to start the analysis</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
