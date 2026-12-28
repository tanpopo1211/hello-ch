// クリック操作game開始

import { createDeck, shuffleDeck } from "./cards.js";
import { 
    createGame, 
    drawCard,
    moveTableau,
    moveWasteToTableau,
    moveToFoundation,
    moveFoundationToTableau,
    checkWin,
    canAutoComplete,
    autoMoveOneCard
} from "./solitaire.js";

const deck = shuffleDeck(createDeck());
const game = createGame(deck)

const stockElement = document.getElementById("stock");
const wasteElement = document.getElementById("waste");
const tableauElement = document.getElementById("tableau");
const foundationsElement = document.getElementById("foundations");
const winMessage = document.getElementById("winMessage");

let selectedCard = null;
let gameFinished = false;
let autoCompleting = false;

function startAutoComplete() {
    if (autoCompleting || gameFinished) return;
    if (!canAutoComplete(game)) return;

    autoCompleting = true;
    selectedCard = null;

    function step() {
        if (checkWin(game)) {
            autoCompleting = false;
            render();
            return;
        }

        const moved = autoMoveOneCard(game);

        if (!moved) {
            autoCompleting = false;
            render();
            return;
        }

        render();

        setTimeout(step, 150);
    }

    step();
}


function updateGameStatus() {
    if(checkWin(game)) {
        gameFinished = true;
        winMessage.hidden = false;
    }
}


function createCardElement(card) {
    const element = document.createElement("div");
    element.classList.add("card");

    // 背景用Unicode
    const background = document.createElement("span");
    background.classList.add("card-background");
    background.textContent = "█";

    // トランプ用Unicode
    const symbol = document.createElement("span");
    symbol.classList.add("card-symbol");

    if (!card.faceUp) {
        symbol.textContent = "🂠";
        element.classList.add("back");
    } else {
        symbol.textContent = card.unicode;

        if (card.suit === "heart" || card.suit === "diamond") {
            element.classList.add("red");
        } else {
            element.classList.add("black");
        }
    }

    element.append(background, symbol);

    return element;
}


function render() {
    // 山札
    stockElement.replaceChildren();

    if (game.stock.length > 0) {
        stockElement.appendChild(
            createCardElement({ faceUp: false })
        );
    }

    // めくったカードの置き場
    wasteElement.replaceChildren();

    if (game.waste.length > 0) {
        const element = createCardElement(game.waste.at(-1));

        if (selectedCard?.type === "waste") {
            element.classList.add("selected");
        }

        wasteElement.appendChild(element);
    }

    // 組札
    foundationsElement.replaceChildren();

    game.foundations.forEach((foundation, foundationIndex) => {
        const pile = document.createElement("div");
        pile.classList.add("pile");

        if (foundation.length > 0) {
            const element = createCardElement(foundation.at(-1));

            if(
                selectedCard?.type === "foundation" &&
                selectedCard.index === foundationIndex
            ) {
                element.classList.add("selected");
            }

            pile.appendChild(element);
        }

        // 組札をクリックしたとき
        pile.addEventListener("click", () => {
            // 何も選択していない場合は組札を選択
            if (!selectedCard) {
                if(foundation.length === 0) return;

                selectedCard = {
                    type: "foundation",
                    index: foundationIndex
                };

                render();
                return;
            }

            // 場札・捨て札から組札への移動
            const moved = moveToFoundation(
                game,
                selectedCard,
                foundationIndex
            );

            if (moved) {
                selectedCard = null;
                render();
            }
        });

        foundationsElement.appendChild(pile);
    });

    // 場札
    tableauElement.replaceChildren();

    game.tableau.forEach((column, colIndex) => {
        const columnElement = document.createElement("div");
        columnElement.classList.add("column");

        // 列をクリックしたとき
        columnElement.addEventListener("click", () => {
            if (!selectedCard) return;

            let moved = false;

            if(selectedCard.type === "foundation") {
                moved = moveFoundationToTableau(
                    game,
                    selectedCard.index,
                    colIndex
                );
            } else if(selectedCard.type === "waste") {
                moved = moveWasteToTableau(game, colIndex);
            } else if(selectedCard.type === "tableau") {
                moved = moveTableau(
                    game,
                    selectedCard.col,
                    selectedCard.index,
                    colIndex
                );
            }

            if (moved) {
                selectedCard = null;
                render();
            }
        });

        column.forEach((card, cardIndex) => {
            const element = createCardElement(card);

            if (card.faceUp) {
                element.addEventListener("click", event => {
                    event.stopPropagation();

                    if (selectedCard) {
                        let moved = false;

                        if(selectedCard.type === "foundation") {
                            moved = moveFoundationToTableau(
                                game,
                                selectedCard.index,
                                colIndex
                            );
                        } else if(selectedCard.type === "waste") {
                            moved = moveWasteToTableau(game, colIndex);
                        } else if(selectedCard.type === "tableau") {
                            moved = moveTableau(
                                game,
                                selectedCard.col,
                                selectedCard.index,
                                colIndex
                            );
                        }

                        if (moved) {
                            selectedCard = null;
                            render();
                            return;
                        }
                    }

                    selectedCard = {
                        type: "tableau",
                        col: colIndex,
                        index: cardIndex
                    };

                    render();
                });
            }

            // 選択中のカードを強調
            if (
                selectedCard &&
                selectedCard.col === colIndex &&
                cardIndex >= selectedCard.index
            ) {
                element.classList.add("selected");
            }

            columnElement.appendChild(element);
        });

        tableauElement.appendChild(columnElement);
    });

    updateGameStatus();

    if(!autoCompleting && !gameFinished) {
        startAutoComplete();
    }
}

stockElement.addEventListener("click", () => {
    drawCard(game);
    render();
})

wasteElement.addEventListener("click", () => {
    if(game.waste.length === 0) return;

    selectedCard = {
        type: "waste"
    };

    render();
})

render();

