
import type { Quote } from '../types';

// Local fallback quotes
let localQuotes: Quote[] = [];
let loadingPromise: Promise<void> | null = null;

const fetchLocalQuotes = async (): Promise<void> => {
    try {
        const response = await fetch('/quotes.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        localQuotes = await response.json();
    } catch (error) {
        console.error("Could not load local quotes:", error);
        // A default quote if fetching JSON fails
        localQuotes = [{ quote: "The sun is a daily reminder that we too can rise again from the darkness, that we too can shine our own light.", author: "S. Ajna" }];
    }
};

async function loadLocalQuotes(): Promise<void> {
    if (localQuotes.length > 0) {
        return;
    }
    if (loadingPromise) {
        return loadingPromise;
    }
    loadingPromise = fetchLocalQuotes();
    await loadingPromise;
    loadingPromise = null;
}

async function getFallbackQuote(): Promise<Quote> {
    await loadLocalQuotes();
    if (!localQuotes || localQuotes.length === 0) {
        // A hardcoded fallback in case the array is empty after loading
        return { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" };
    }
    const randomIndex = Math.floor(Math.random() * localQuotes.length);
    return localQuotes[randomIndex];
}


export async function generateHopefulQuote(): Promise<Quote> {
  try {
    // Fetch quote from our secure serverless function
    const response = await fetch('/.netlify/functions/generateQuote');
    
    if (!response.ok) {
      // If the function fails, throw an error to trigger the fallback
      throw new Error(`Netlify function failed with status: ${response.status}`);
    }

    const generatedQuote: Quote = await response.json();

    if (generatedQuote.quote && generatedQuote.author) {
      return generatedQuote;
    } else {
      console.error("Generated quote is not in the expected format:", generatedQuote);
      return getFallbackQuote();
    }

  } catch (error) {
    console.error("Error fetching quote from serverless function, using fallback.", error);
    return getFallbackQuote();
  }
}