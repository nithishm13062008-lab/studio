"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Wrench, SquareRadical, Delete, Equal, Divide, Minus, Plus, X } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";

type ButtonType = 'number' | 'operator' | 'clear' | 'backspace' | 'equals' | 'decimal' | 'sqrt';
type CalcButton = {
  value: string;
  type: ButtonType;
  display?: React.ReactNode;
  className?: string;
};

const buttons: CalcButton[] = [
  { value: 'AC', type: 'clear', className: 'bg-accent/80 hover:bg-accent/90 text-accent-foreground' },
  { value: 'DEL', type: 'backspace', display: <Delete className="h-6 w-6" />, className: 'bg-secondary hover:bg-secondary/80' },
  { value: '/', type: 'operator', display: <Divide className="h-6 w-6" />, className: 'bg-secondary hover:bg-secondary/80' },
  { value: '7', type: 'number' },
  { value: '8', type: 'number' },
  { value: '9', type: 'number' },
  { value: '*', type: 'operator', display: <X className="h-6 w-6" />, className: 'bg-secondary hover:bg-secondary/80' },
  { value: '4', type: 'number' },
  { value: '5', type: 'number' },
  { value: '6', type: 'number' },
  { value: '-', type: 'operator', display: <Minus className="h-6 w-6" />, className: 'bg-secondary hover:bg-secondary/80' },
  { value: '1', type: 'number' },
  { value: '2', type: 'number' },
  { value: '3', type: 'number' },
  { value: '+', type: 'operator', display: <Plus className="h-6 w-6" />, className: 'bg-secondary hover:bg-secondary/80' },
  { value: '0', type: 'number', className: 'col-span-2' },
  { value: '.', type: 'decimal' },
  { value: '=', type: 'equals', display: <Equal className="h-6 w-6" />, className: 'bg-primary hover:bg-primary/90' },
];

export default function Calculator() {
  const [expression, setExpression] = useState<string>("");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isResultDisplayed, setIsResultDisplayed] = useState(false);

  const animatedResult = useCountUp(result ?? 0, 500);

  const safeEvaluate = (exp: string): number | string => {
    try {
      const sanitizedExp = exp
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/[^-()\d/*+.]/g, (char) => {
            if (['M', 'a', 't', 'h', 's', 'q', 'r'].includes(char)) {
                return char;
            }
            return '';
        });

      if (/[\d\s)]\s*Math\.sqrt\s*\([\d\s.]+\)/.test(sanitizedExp) && !/[-+*/(]\s*Math\.sqrt/.test(sanitizedExp)) {
          throw new Error("Invalid format");
      }

      const evalResult = new Function('return ' + sanitizedExp)();

      if (typeof evalResult !== 'number' || !isFinite(evalResult)) {
        return "Error: Invalid Operation";
      }
      // Round to avoid floating point inaccuracies
      return parseFloat(evalResult.toPrecision(12));
    } catch (e) {
      if (e instanceof Error) {
        if (e.message.includes('by zero')) return "Error: Division by zero";
        return "Error: Invalid Format";
      }
      return "Error";
    }
  };

  const handleButtonClick = (button: CalcButton) => {
    setError(null);
    const { type, value } = button;

    switch (type) {
      case 'number':
        if (isResultDisplayed) {
          setExpression(value);
          setIsResultDisplayed(false);
        } else {
          setExpression(prev => prev + value);
        }
        break;
      
      case 'operator':
        if (expression === '' && result !== null) {
          setExpression(`${result} ${value} `);
        } else if (expression.length > 0) {
          const lastChar = expression.trim().slice(-1);
          if (['+', '-', '*', '/'].includes(lastChar)) {
            setExpression(prev => prev.trim().slice(0, -1) + ` ${value} `);
          } else {
            setExpression(prev => `${prev} ${value} `);
          }
        }
        setIsResultDisplayed(false);
        break;

      case 'decimal':
        const parts = expression.split(/[\s()*/+-]/);
        const lastPart = parts[parts.length - 1];
        if (!lastPart.includes('.')) {
          setExpression(prev => prev + '.');
        }
        break;

      case 'clear':
        setExpression("");
        setResult(null);
        setError(null);
        setIsResultDisplayed(false);
        break;

      case 'backspace':
        if (isResultDisplayed) break;
        setExpression(prev => prev.slice(0, -1));
        break;

      case 'equals':
        if(expression.trim() === '') break;
        const finalResult = safeEvaluate(expression);
        if (typeof finalResult === 'number') {
          setResult(finalResult);
          setExpression(prev => `${prev} =`);
          setIsResultDisplayed(true);
        } else {
          setError(finalResult);
        }
        break;
        
      case 'sqrt':
        if (isResultDisplayed && result !== null) {
            const sqrtResult = Math.sqrt(result);
            setResult(sqrtResult);
            setExpression(`√(${result}) =`);
        } else if (expression.trim() !== '') {
            const evalExp = safeEvaluate(expression);
            if (typeof evalExp === 'number') {
                const sqrtResult = Math.sqrt(evalExp);
                setResult(sqrtResult);
                setExpression(`√(${expression}) =`);
                setIsResultDisplayed(true);
            } else {
                setError(evalExp);
            }
        }
        break;
    }
  };

  const displayExpression = isResultDisplayed ? expression : (expression || '0');
  const formattedResult = (isResultDisplayed || result !== null) 
    ? animatedResult.toLocaleString('en-US', { maximumFractionDigits: 10 }) 
    : '';

  return (
    <Card className="w-full max-w-xs mx-auto shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20 rounded-2xl overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="font-headline text-xl text-primary/80">CalcuNext</CardTitle>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                <Wrench className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2">
              <Button variant="ghost" size="icon" className="h-12 w-12" onClick={() => handleButtonClick({ value: 'sqrt', type: 'sqrt'})}>
                <SquareRadical className="h-6 w-6" />
              </Button>
            </PopoverContent>
          </Popover>
        </div>
        <div className="bg-background/50 rounded-lg p-4 text-right overflow-hidden break-words min-h-[120px] flex flex-col justify-end">
          <div className="text-muted-foreground text-2xl h-8 truncate" title={displayExpression}>{displayExpression}</div>
          <div className="text-foreground font-bold text-5xl h-14">
            {error ? <span className="text-destructive text-2xl animate-pulse">{error}</span> : formattedResult}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-2">
          {buttons.map((btn) => (
            <Button
              key={btn.value}
              onClick={() => handleButtonClick(btn)}
              variant={btn.type === 'number' || btn.type === 'decimal' ? 'outline' : 'default'}
              className={cn(
                "h-16 text-2xl font-semibold rounded-xl focus:ring-ring focus:ring-offset-2 focus:ring-2",
                btn.className
              )}
            >
              {btn.display || btn.value}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
