// rule

// tableau：7列の場札
// stock：山札
// waste：山札からめくったカードの置き場
// foundations：AからKまで積み上げる4つの組札

export function createGame(deck) {
    const tableau = Array.from({ length: 7 }, () => []);

    let index = 0;

    // 7列にカードを配る
    for (let col = 0; col < 7; col++) {
        for (let row = 0; row <= col; row++) {
            tableau[col].push({
                ...deck[index++],
                faceUp: row === col
            });
        }
    }

    // 残り24枚を山札にする
    const stock = deck.slice(index).map(card => ({
        ...card,
        faceUp: false
    }));

    return {
        tableau,
        stock,
        waste: [],
        foundations: [[], [], [], []]
    };
}

export function drawCard(game) {
    // 山札が残っている場合
    if (game.stock.length > 0) {
        const card = game.stock.pop();

        card.faceUp = true;

        game.waste.push(card);

        return;
    }

    // 山札が空の場合、捨て札を山札に戻す
    if (game.waste.length > 0) {
        game.stock = game.waste.reverse();

        game.stock.forEach(card => {
            card.faceUp = false;
        });

        game.waste = [];
    }
}

function isRed(card) {
    return card.suit === "heart" || card.suit === "diamond";
}

export function moveTableau(game, fromCol, cardIndex, toCol) {
    if (fromCol === toCol) return false;

    const from = game.tableau[fromCol];
    const to = game.tableau[toCol];

    if (!from || !to) return false;

    const movingCards = from.slice(cardIndex);

    if (movingCards.length === 0) return false;

    // 裏向きカードは移動できない
    if (movingCards.some(card => !card.faceUp)) {
        return false;
    }

    // 移動するカード同士が正しく並んでいるか
    for (let i = 0; i < movingCards.length - 1; i++) {
        const current = movingCards[i];
        const next = movingCards[i + 1];

        if (
            current.rank !== next.rank + 1 ||
            isRed(current) === isRed(next)
        ) {
            return false;
        }
    }

    const firstCard = movingCards[0];

    if (to.length === 0) {
        // 空の列にはKだけ置ける
        if (firstCard.rank !== 13) return false;
    } else {
        const lastCard = to[to.length - 1];

        if (
            !lastCard.faceUp ||
            lastCard.rank !== firstCard.rank + 1 ||
            isRed(lastCard) === isRed(firstCard)
        ) {
            return false;
        }
    }

    // カードを移動
    to.push(...from.splice(cardIndex));

    // 移動元の最後のカードを表向きにする
    if (from.length > 0) {
        from[from.length - 1].faceUp = true;
    }

    return true;
}

export function moveWasteToTableau(game, toCol) {
    const card = game.waste.at(-1);
    const to = game.tableau[toCol];

    if (!card || !to) return false;

    if (to.length === 0) {
        // 空の列にはKだけ置ける
        if (card.rank !== 13) return false;
    } else {
        const lastCard = to.at(-1);

        // 数字が1つ小さく、色が交互であること
        if (
            !lastCard.faceUp ||
            lastCard.rank !== card.rank + 1 ||
            isRed(lastCard) === isRed(card)
        ) {
            return false;
        }
    }

    // 捨て札から場札へ移動
    to.push(game.waste.pop());

    return true;
}

export function moveToFoundation(game, selectedCard, foundationIndex) {
    const foundation = game.foundations[foundationIndex];

    if (!foundation || !selectedCard) return false;

    let card;

    // 捨て札から移動する場合
    if (selectedCard.type === "waste") {
        card = game.waste.at(-1);
    }

    // 場札から移動する場合
    else if (selectedCard.type === "tableau") {
        const column = game.tableau[selectedCard.col];

        if (!column) return false;

        // 場札の一番下のカードだけ移動可能
        if (selectedCard.index !== column.length - 1) {
            return false;
        }

        card = column.at(-1);
    }

    if (!card || !card.faceUp) return false;

    // 組札の移動ルール
    if (foundation.length === 0) {
        if (card.rank !== 1) return false;
    } else {
        const lastCard = foundation.at(-1);

        if (
            lastCard.suit !== card.suit ||
            card.rank !== lastCard.rank + 1
        ) {
            return false;
        }
    }

    // 実際にカードを移動
    if (selectedCard.type === "waste") {
        foundation.push(game.waste.pop());
    } else {
        const column = game.tableau[selectedCard.col];

        foundation.push(column.pop());

        // 裏向きカードが一番上になったら表にする
        if (column.length > 0) {
            column.at(-1).faceUp = true;
        }
    }

    return true;
}

export function moveFoundationToTableau(game, fromFoundation, toCol) {
    const foundation = game.foundations[fromFoundation];
    const to = game.tableau[toCol];

    if (!foundation || !to) return false;

    const card = foundation.at(-1);

    if (!card) return false;

    // 空の列にはKだけ置ける
    if (to.length === 0) {
        if (card.rank !== 13) return false;
    } else {
        const lastCard = to.at(-1);

        // 数字が1つ小さく、色が交互であること
        if (
            !lastCard.faceUp ||
            lastCard.rank !== card.rank + 1 ||
            isRed(lastCard) === isRed(card)
        ) {
            return false;
        }
    }

    // 組札から場札へ移動
    to.push(foundation.pop());

    return true;
}

export function checkWin(game) {
    return game.foundations.every(
        foundation => foundation.length === 13
    );
}

// 自動完成を開始できるか
export function canAutoComplete(game) {
    return (
        game.stock.length === 0 &&
        game.waste.length === 0 &&
        game.tableau.every(column =>
            column.every(card => card.faceUp)
        )
    );
}

// 場札から組札へ1枚移動する
export function autoMoveOneCard(game) {
    for (let col = 0; col < 7; col++) {
        const column = game.tableau[col];

        if (column.length === 0) continue;

        const cardIndex = column.length - 1;

        for (let foundation = 0; foundation < 4; foundation++) {
            const moved = moveToFoundation(
                game,
                {
                    type: "tableau",
                    col,
                    index: cardIndex
                },
                foundation
            );

            if (moved) return true;
        }
    }

    return false;
}