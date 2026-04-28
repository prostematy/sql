import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { questions } from '@/data/questions';

export async function POST(req: Request) {
  try {
    const { query, questionId } = await req.json();
    
    if (!query) {
      return NextResponse.json({ success: false, error: 'Nevyplnil(a) jsi žádný dotaz.' }, { status: 400 });
    }

    const question = questions.find(q => q.id === questionId);
    if (!question) {
      return NextResponse.json({ success: false, error: 'Otázka nebyla nalezena.' }, { status: 404 });
    }

    const db = await getDb();
    
    // Clear state just in case
    try { await db.query('ROLLBACK;'); } catch (e) {}

    // 1. Spočítáme správný výsledek
    let correctRows: any[] = [];
    let correctCols: string[] = [];
    try {
      const correctRaw = await db.exec(`BEGIN;\n${question.answer}\n${question.checkQuery || ''}\nROLLBACK;`);
      
      // last result before ROLLBACK is the one we want to compare
      // db.exec returns array of results for each statement
      const targetRes = correctRaw[correctRaw.length - 2];
      correctRows = targetRes.rows || [];
      correctCols = targetRes.fields?.map((f: any) => f.name) || [];
    } catch (e: any) {
      console.error("Error in correct answer query:", e);
      try { await db.query('ROLLBACK;'); } catch (err) {}
      return NextResponse.json({ success: false, error: `Chyba v kontrolním dotazu serveru: ${e.message}` }, { status: 500 });
    }

    // 2. Provedeme dotaz studenta
    let userRows: any[] = [];
    let userCols: string[] = [];
    let userResults = [];
    try {
      const userRaw = await db.exec(`BEGIN;\n${query}\n${question.checkQuery || ''}\nROLLBACK;`);
      
      // Get all outputs for the student query to show them in the UI
      // We skip BEGIN (0) and ROLLBACK (last)
      const executionResults = userRaw.slice(1, -1);
      
      // Map outputs for the UI
      userResults = executionResults.map((r: any) => ({
        command: r.query || 'Query',
        rowCount: r.affectedRows,
        columns: r.fields?.map((f: any) => ({ name: f.name, type: f.dataTypeID })) || [],
        rows: r.rows || []
      }));

      // The target result to check is the last statement before ROLLBACK
      const targetRes = userRaw[userRaw.length - 2];
      userRows = targetRes.rows || [];
      userCols = targetRes.fields?.map((f: any) => f.name) || [];
      
      if (question.checkQuery) {
        // Obvykle pokud je checkQuery, tak výsledek checkQuery nechceme ukazovat studentovi jako součást jeho dotazu, 
        // studentům ukážeme jen to, co spustili.
        userResults.pop();
      }

    } catch (e: any) {
      try { await db.query('ROLLBACK;'); } catch (err) {}
      return NextResponse.json({ success: false, error: e.message }, { status: 400 });
    }

    // 3. Porovnáme výsledky
    const isCorrect = deepEqual(userRows, correctRows);

    return NextResponse.json({ 
      success: true, 
      isCorrect, 
      results: userResults,
      message: isCorrect ? 'Výborně! Tvé řešení je naprosto správné.' : 'Tvé řešení není přesné. Zkus to znovu.',
      correctRowsCount: correctRows.length,
      userRowsCount: userRows.length
    });
    
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Neočekávaná chyba serveru.' }, { status: 500 });
  }
}

// Helper pro hluboké porovnávání JSON objektů (vrácených řádků)
function deepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;

  if (typeof obj1 !== 'object' || obj1 === null || 
      typeof obj2 !== 'object' || obj2 === null) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) return false;

  for (let key of keys1) {
    if (!keys2.includes(key) || !deepEqual(obj1[key], obj2[key])) {
      return false;
    }
  }

  return true;
}
