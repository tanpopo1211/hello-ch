// デッキ生成シャッフル

export function createDeck() {
    const deck = [];

    const suits = [
        { name: "spade", code: 0x1F0A0 },
        { name: "heart", code: 0x1F0B0 },
        { name: "diamond", code: 0x1F0C0 },
        { name: "club", code: 0x1F0D0 }
    ];

    for (const suit of suits) {
        for (let rank = 1; rank <= 13; rank++) {
            // Unicodeでは12がナイトなので、QとKをずらす
            const offset = rank >= 12 ? rank + 1 : rank;

            deck.push({
                suit: suit.name,
                rank: rank,
                unicode: String.fromCodePoint(suit.code + offset)
            });
        }
    }

    return deck;
}

export function shuffleDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
}