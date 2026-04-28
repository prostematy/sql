import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { query } = await req.json();
    if (!query) {
      return NextResponse.json({ success: false, error: 'No query provided' }, { status: 400 });
    }

    const db = await getDb();
    
    // Try to rollback any stray transactions just in case
    try { await db.query('ROLLBACK;'); } catch (e) {}
    
    let resultsRaw;
    try {
      resultsRaw = await db.exec(`BEGIN; \n ${query} \n ; ROLLBACK;`);
    } catch (queryError: any) {
      // If the query failed (e.g. syntax error), the transaction is aborted. Let's explicitly rollback.
      try { await db.query('ROLLBACK;'); } catch (e) {}
      throw queryError;
    }
    
    // resultsRaw is an array. The first is BEGIN, the last is ROLLBACK.
    // The ones in between are the user's queries.
    // We filter out BEGIN, ROLLBACK, and any empty statement results.
    const userResults = resultsRaw.slice(1, -1);
    
    const mappedResults = userResults.map((r: any) => ({
      command: r.query, // or can we synthesize it?
      rowCount: r.affectedRows, // PGLite uses affectedRows
      columns: r.fields?.map((f: any) => ({ name: f.name, type: f.dataTypeID })) || [],
      rows: r.rows || []
    }));

    // if mappedResults is empty (e.g. user just send comments), we handle it
    return NextResponse.json({ success: true, results: mappedResults });
    
  } catch (error: any) {
    // If it threw, it probably rolled back implicitly or the query was invalid.
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
