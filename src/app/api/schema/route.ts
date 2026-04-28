import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const query = `
      SELECT 
        table_name, 
        column_name, 
        data_type 
      FROM 
        information_schema.columns 
      WHERE 
        table_schema = 'public' 
      ORDER BY 
        table_name, ordinal_position;
    `;
    
    const db = await getDb();
    const result = await db.query(query);

    const schema: Record<string, { name: string; type: string }[]> = {};
    
    for (const row of result.rows as any[]) {
      if (!schema[row.table_name]) {
        schema[row.table_name] = [];
      }
      schema[row.table_name].push({
        name: row.column_name,
        type: row.data_type,
      });
    }

    return NextResponse.json({ success: true, schema });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
