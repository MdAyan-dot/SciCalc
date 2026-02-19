'use client';

import {
  BrainCircuit,
  ChevronLeft,
  History,
  Sigma,
} from 'lucide-react';
import * as React from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { evaluateExpression } from '@/lib/math-eval';
import { CalculatorButton } from './calculator-button';
import { HistoryPanel } from './history-panel';
import { UnitConverterPanel } from './unit-converter-panel';

type State = {
  expression: string;
  display: string;
  history: { expression: string; result: string }[];
  memory: number;
  lastResult: string;
  isResultDisplayed: boolean;
};

type Action =
  | { type: 'ADD_TOKEN'; payload: string }
  | { type: 'DELETE' }
  | { type: 'CLEAR' }
  | { type: 'EVALUATE' }
  | { type: 'MEMORY_CLEAR' }
  | { type: 'MEMORY_RECALL' }
  | { type: 'MEMORY_ADD' }
  | { type: 'MEMORY_SUBTRACT' }
  | { type: 'LOAD_HISTORY'; payload: { expression: string, result: string } };

const initialState: State = {
  expression: '',
  display: '0',
  history: [],
  memory: 0,
  lastResult: '0',
  isResultDisplayed: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_TOKEN': {
      const token = action.payload;
      if (state.isResultDisplayed && !['+', '-', '×', '÷', '^'].includes(token)) {
        return {
          ...state,
          expression: token,
          display: token,
          isResultDisplayed: false,
        };
      }

      if (state.expression === '0' && token !== '.') {
         const newExpression = state.expression.slice(0, -1) + token;
         return {
          ...state,
          expression: newExpression,
          display: newExpression,
          isResultDisplayed: false,
        };
      }
      
      const newExpression = state.expression + token;
      return {
        ...state,
        expression: newExpression,
        display: newExpression,
        isResultDisplayed: false,
      };
    }
    case 'DELETE':
      if (state.isResultDisplayed || state.expression.length <= 1) {
        return { ...state, expression: '', display: '0' };
      }
      const newExpression = state.expression.slice(0, -1);
      return { ...state, expression: newExpression, display: newExpression };
    case 'CLEAR':
      return { ...initialState, history: state.history, memory: state.memory };
    case 'EVALUATE': {
      if (!state.expression) return state;
      const result = evaluateExpression(state.expression, parseFloat(state.lastResult));
      if (result === 'Error') {
        return { ...state, display: 'Error', expression: '', isResultDisplayed: true };
      }
      const newHistory = [...state.history, { expression: state.expression, result }];
      return {
        ...state,
        display: result,
        expression: result,
        history: newHistory,
        lastResult: result,
        isResultDisplayed: true,
      };
    }
    case 'MEMORY_CLEAR':
      return { ...state, memory: 0 };
    case 'MEMORY_RECALL': {
       const newExpression = state.isResultDisplayed ? String(state.memory) : state.expression + String(state.memory);
       return {
        ...state,
        expression: newExpression,
        display: newExpression,
        isResultDisplayed: state.isResultDisplayed
      };
    }
    case 'MEMORY_ADD': {
      const currentVal = parseFloat(state.display) || 0;
      return { ...state, memory: state.memory + currentVal };
    }
    case 'MEMORY_SUBTRACT': {
      const currentVal = parseFloat(state.display) || 0;
      return { ...state, memory: state.memory - currentVal };
    }
    case 'LOAD_HISTORY': {
        return {
            ...state,
            expression: action.payload.expression,
            display: action.payload.expression,
            isResultDisplayed: false,
        };
    }
    default:
      return state;
  }
}

const buttons = [
    { label: '(', token: '(', type: 'function' },
    { label: ')', token: ')', type: 'function' },
    { label: 'xʸ', token: '^', type: 'function' },
    { label: '√', token: 'sqrt(', type: 'function' },
    { label: <ChevronLeft />, token: 'DELETE', type: 'special' },

    { label: 'sin', token: 'sin(', type: 'function' },
    { label: 'cos', token: 'cos(', type: 'function' },
    { label: 'tan', token: 'tan(', type: 'function' },
    { label: 'log', token: 'log(', type: 'function' },
    { label: 'ln', token: 'ln(', type: 'function' },

    { label: '7', token: '7', type: 'number' },
    { label: '8', token: '8', type: 'number' },
    { label: '9', token: '9', type: 'number' },
    { label: '÷', token: '÷', type: 'operator' },
    { label: '×', token: '×', type: 'operator' },

    { label: '4', token: '4', type: 'number' },
    { label: '5', token: '5', type: 'number' },
    { label: '6', token: '6', type: 'number' },
    { label: '+', token: '+', type: 'operator' },
    { label: '-', token: '-', type: 'operator' },
    
    { label: '1', token: '1', type: 'number' },
    { label: '2', token: '2', type: 'number' },
    { label: '3', token: '3', type: 'number' },
    { label: 'Ans', token: 'Ans', type: 'number' },
    { label: '=', token: '=', type: 'operator', className: "row-span-2" },
    
    { label: '0', token: '0', type: 'number', className: "col-span-2" },
    { label: '.', token: '.', type: 'number' },
    { label: 'π', token: 'pi', type: 'number' },
];

const memoryButtons = [
    { label: 'M+', token: 'M+', type: 'special' },
    { label: 'M-', token: 'M-', type: 'special' },
    { label: 'MR', token: 'MR', type: 'special' },
    { label: 'MC', token: 'MC', type: 'special' },
]

export default function Calculator() {
  const [state, dispatch] = React.useReducer(reducer, initialState);
  const displayRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (displayRef.current) {
        displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [state.display])

  const handleButtonClick = (token: string) => {
    if (token === 'DELETE') dispatch({ type: 'DELETE' });
    else if (token === 'AC') dispatch({ type: 'CLEAR' });
    else if (token === '=') dispatch({ type: 'EVALUATE' });
    else if (token === 'M+') dispatch({ type: 'MEMORY_ADD' });
    else if (token === 'M-') dispatch({ type: 'MEMORY_SUBTRACT' });
    else if (token === 'MR') dispatch({ type: 'MEMORY_RECALL' });
    else if (token === 'MC') dispatch({ type: 'MEMORY_CLEAR' });
    else dispatch({ type: 'ADD_TOKEN', payload: token });
  };

  return (
    <Card className="w-full max-w-md mx-auto bg-card/80 backdrop-blur-sm border-primary/20 shadow-2xl shadow-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg font-medium text-muted-foreground">
          <div className='flex items-center gap-2'>
            <Sigma size={20} />
            SciCalc
          </div>
          <div className="flex gap-2">
            <HistoryPanel history={state.history} onSelect={(item) => dispatch({ type: 'LOAD_HISTORY', payload: item })} />
            <UnitConverterPanel currentValue={state.display} />
          </div>
        </CardTitle>
        <div 
          ref={displayRef}
          className="text-right h-24 text-6xl font-light tracking-wide text-foreground pt-4 pb-2 px-2 overflow-x-auto whitespace-nowrap"
          style={{ scrollbarWidth: 'none' }}
        >
          {state.display}
        </div>
        <CardDescription className='text-right h-6 text-accent truncate'>{state.isResultDisplayed ? state.expression : ' '}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 grid-rows-6 gap-2">
            {buttons.map(({ label, token, type, className }) => (
                <CalculatorButton
                    key={token}
                    variant={type as any}
                    onClick={() => handleButtonClick(token)}
                    className={className}
                    aria-label={typeof label === 'string' ? label : token}
                >
                    {label}
                </CalculatorButton>
            ))}
        </div>
        <div className='grid grid-cols-5 gap-2 mt-2'>
            <CalculatorButton variant="special" onClick={() => handleButtonClick('AC')}>AC</CalculatorButton>
            {memoryButtons.map(({label, token, type}) => (
                <CalculatorButton key={token} variant={type as any} onClick={() => handleButtonClick(token)}>
                    {label}
                </CalculatorButton>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
