"use client";

import PropertyForm from "@/components/propertyform";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useState } from "react";

interface Data {
  [key: string]: string | number | boolean;
}

export default function DashboardPage() {
  const [submittedData, setSubmittedData] = useState<Data | null>(null);
  const [result, setResult] = useState<number | null>(null);

  // ROI Calculation
  const calculateROI = (propertyPrice: number) => {
    // Assumptions
    const monthlyRent = propertyPrice * 0.004; // 0.4% of property value per month
    const annualRent = monthlyRent * 12;
    const annualExpenses = annualRent * 0.3; // 30% for taxes, maintenance, insurance
    const netAnnualIncome = annualRent - annualExpenses;
    const roi = (netAnnualIncome / propertyPrice) * 100;
    const rentalYield = (annualRent / propertyPrice) * 100;

    return {
      monthlyRent: monthlyRent.toFixed(2),
      annualRent: annualRent.toFixed(2),
      annualExpenses: annualExpenses.toFixed(2),
      netAnnualIncome: netAnnualIncome.toFixed(2),
      roi: roi.toFixed(2),
      rentalYield: rentalYield.toFixed(2),
      breakEven: (propertyPrice / netAnnualIncome).toFixed(1),
    };
  };

  const roiData = result ? calculateROI(result) : null;

  return (
    <main className="flex flex-1 gap-6 p-8 overflow-y-auto">
      <PropertyForm setSubmittedData={setSubmittedData} setResult={setResult} />

      <div className="flex flex-1 flex-col gap-6">
        {/* 🧾 Output */}
        {submittedData && (
          <div className="mt-6 bg-muted p-4 rounded-md text-sm">
            <h3 className="font-semibold mb-2">Submitted Data:</h3>
            <pre className="overflow-x-auto text-xs bg-background rounded-md p-2">
              {JSON.stringify(submittedData, null, 2)}
            </pre>

            {result && (
              <div className="mt-4 space-y-2">
                <div className="text-lg font-semibold text-green-500">
                  <span className="text-blue-300 leading-2 tracking-widest">
                    Prediction:{" "}
                  </span>
                  {result.toFixed(2)} €
                </div>
                {/* <div className="text-sm text-muted-foreground">
                  <span>Confidence Interval (±1 Std Dev):</span>
                  <div className="text-primary font-semibold mt-1">
                    [{(result - 71502.68).toFixed(2)} € -{" "}
                    {(result + 71502.68).toFixed(2)} €]
                  </div>
                </div> */}
              </div>
            )}
          </div>
        )}

        {/* ROI Analysis */}
        {roiData && (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Investment ROI Analysis
              </CardTitle>
              <CardDescription>
                Estimated return on investment metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">Annual ROI</p>
                  <p className="text-2xl font-bold text-primary">
                    {roiData.roi}%
                  </p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">Rental Yield</p>
                  <p className="text-2xl font-bold text-accent">
                    {roiData.rentalYield}%
                  </p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Monthly Rent (Est.)
                  </p>
                  <p className="text-xl font-semibold">
                    €{roiData.monthlyRent}
                  </p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Break-even Period
                  </p>
                  <p className="text-xl font-semibold">
                    {roiData.breakEven} years
                  </p>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="border-t border-border pt-4 space-y-3">
                <h4 className="font-semibold text-sm">Annual Breakdown</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Gross Rental Income
                    </span>
                    <span className="font-medium text-green-500">
                      +€{roiData.annualRent}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Annual Expenses (30%)
                    </span>
                    <span className="font-medium text-red-400">
                      -€{roiData.annualExpenses}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2">
                    <span className="font-semibold">Net Annual Income</span>
                    <span className="font-bold text-primary">
                      €{roiData.netAnnualIncome}
                    </span>
                  </div>
                </div>
              </div>

              {/* Investment Rating */}
              <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">
                  Investment Rating
                </p>
                <p className="font-semibold">
                  {parseFloat(roiData.roi) >= 8 ? (
                    <span className="text-green-500">
                      🟢 Excellent Investment
                    </span>
                  ) : parseFloat(roiData.roi) >= 5 ? (
                    <span className="text-accent">🟡 Good Investment</span>
                  ) : (
                    <span className="text-orange-500">
                      🟠 Moderate Investment
                    </span>
                  )}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
