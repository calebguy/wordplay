import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const word = searchParams.get('word');

  if (!word) {
    return NextResponse.json({ error: 'Word parameter is required' }, { status: 400 });
  }

  // Words over 10 letters don't work well with the anagram API
  if (word.length > 10) {
    return NextResponse.json(
      { error: 'Words over 10 letters are not supported' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(`http://www.anagramica.com/all/:${encodeURIComponent(word)}`);

    if (!response.ok) {
      throw new Error(`Anagram API returned ${response.status}`);
    }

    const data = await response.json();

    // Filter out single-letter results (except 'a') and the special case 'kc'
    const filteredAnagrams = (data.all as string[]).filter((anagram: string) => {
      if (anagram.length === 1 && anagram !== 'a') return false;
      if (anagram === 'kc') return false;
      return true;
    });

    return NextResponse.json({ all: filteredAnagrams });
  } catch (error) {
    console.error('Error fetching anagrams:', error);
    return NextResponse.json(
      { error: 'Failed to fetch anagrams' },
      { status: 500 }
    );
  }
}
