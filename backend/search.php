<?php

const MIN_EXACT_RESULTS = 3;
const MIN_SCORE = 0.45;

function normalizeText(string $text): string
{
    $text = mb_strtolower($text);
    $text = preg_replace('/[^a-z0-9\s]+/u', ' ', $text);
    return trim(preg_replace('/\s+/', ' ', $text));
}

function similarity(string $a, string $b): float
{
    $maxLength = max(strlen($a), strlen($b));
    if ($maxLength === 0) {
        return 1.0;
    }
    return 1.0 - levenshtein($a, $b) / $maxLength;
}

function trigrams(string $text): array
{
    $text = str_replace(' ', '', $text);
    if (strlen($text) < 3) {
        return [$text => true];
    }
    $grams = [];
    for ($i = 0; $i <= strlen($text) - 3; $i++) {
        $grams[substr($text, $i, 3)] = true;
    }
    return $grams;
}

function trigramOverlap(array $a, array $b): float
{
    if (!$a || !$b) {
        return 0.0;
    }
    return 2.0 * count(array_intersect_key($a, $b)) / (count($a) + count($b));
}

function fuzzyScore(string $query, string $title): float
{
    $queryWords = explode(' ', $query);
    $titleWords = explode(' ', $title);

    $wordScore = 0.0;
    foreach ($queryWords as $queryWord) {
        $best = 0.0;
        foreach ($titleWords as $titleWord) {
            $best = max($best, similarity($queryWord, $titleWord));
        }
        $wordScore += $best;
    }
    $wordScore /= count($queryWords);

    $trigramScore = trigramOverlap(trigrams($query), trigrams($title));

    $fullScore = similarity($query, $title);

    return $wordScore * 0.6 + $trigramScore * 0.25 + $fullScore * 0.15;
}

function searchProducts(array $products, string $query, bool $sortByRelevance): array
{
    $query = normalizeText($query);
    if ($query === '') {
        return $products;
    }

    $exact = [];
    $similar = [];

    foreach ($products as $product) {
        $title = normalizeText($product['name']);

        if (str_contains($title, $query)) {
            $exact[] = $product;
            continue;
        }

        $score = fuzzyScore($query, $title);
        if ($score >= MIN_SCORE) {
            $product['fuzzy'] = true;
            $product['score'] = $score;
            $similar[] = $product;
        }
    }

    if (count($exact) >= MIN_EXACT_RESULTS) {
        return $exact;
    }

    if ($sortByRelevance) {
        usort($similar, fn ($a, $b) => $b['score'] <=> $a['score']);
        $result = array_merge($exact, $similar);
    } else {
        $found = [];
        foreach (array_merge($exact, $similar) as $product) {
            $found[$product['id']] = $product;
        }
        $result = [];
        foreach ($products as $product) {
            if (isset($found[$product['id']])) {
                $result[] = $found[$product['id']];
            }
        }
    }

    return array_map(function ($product) {
        unset($product['score']);
        return $product;
    }, $result);
}
