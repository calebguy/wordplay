import { NextRequest, NextResponse } from 'next/server';

const API_KEY = process.env.YANDEX_DICTIONARY_API_KEY;

export async function GET(request: NextRequest) {
  if (!API_KEY) {
    return NextResponse.json({ error: 'Dictionary API key not configured' }, { status: 500 });
  }

  const searchParams = request.nextUrl.searchParams;
  const word = searchParams.get('word');

  if (!word) {
    return NextResponse.json({ error: 'Word parameter is required' }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://dictionary.yandex.net/api/v1/dicservice.json/lookup?key=${API_KEY}&lang=en-en&text=${encodeURIComponent(word)}`
    );

    if (!response.ok) {
      throw new Error(`Dictionary API returned ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching dictionary data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dictionary data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!API_KEY) {
    return NextResponse.json({ error: 'Dictionary API key not configured' }, { status: 500 });
  }

  try {
    const { words } = await request.json();

    if (!words || !Array.isArray(words)) {
      return NextResponse.json({ error: 'Words array is required' }, { status: 400 });
    }

    const results = await Promise.all(
      words.map(async (word: string) => {
        try {
          const response = await fetch(
            `https://dictionary.yandex.net/api/v1/dicservice.json/lookup?key=${API_KEY}&lang=en-en&text=${encodeURIComponent(word)}`
          );
          if (!response.ok) return { word, def: [] };
          return await response.json();
        } catch {
          return { word, def: [] };
        }
      })
    );

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Error fetching dictionary data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dictionary data' },
      { status: 500 }
    );
  }
}
