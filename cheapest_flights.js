/**
 * Encontra o menor custo de src até dst com no máximo k paradas.
 *
 * Complexidade de Tempo: O(k * E), onde E é o número de voos.
 * Complexidade de Espaço: O(n), para armazenar os arrays de custos.
 *
 * @param {number} n - Número de cidades (0 a n - 1)
 * @param {number[][]} flights - Lista de [origem, destino, preco]
 * @param {number} src - Cidade de origem
 * @param {number} dst - Cidade de destino
 * @param {number} k - Máximo de paradas intermediárias
 * @return {number}
 */
function findCheapestPrice(n, flights, src, dst, k) {
  let prices = new Array(n).fill(Infinity);
  prices[src] = 0;

  // k paradas permitem percorrer até k + 1 arestas
  for (let i = 0; i <= k; i++) {
    // O clone evita relaxar múltiplas arestas na mesma rodada,
    // o que violaria o limite atual de paradas.
    const nextPrices = [...prices];
    let hasUpdates = false;

    for (const [from, to, price] of flights) {
      if (prices[from] === Infinity) continue;

      const newCost = prices[from] + price;
      if (newCost < nextPrices[to]) {
        nextPrices[to] = newCost;
        hasUpdates = true;
      }
    }

    prices = nextPrices;

    // Otimização: encerra cedo se nenhuma rota melhorou nesta rodada
    if (!hasUpdates) break;
  }

  return prices[dst] === Infinity ? -1 : prices[dst];
}

// --- Casos de teste rápidos ---
console.assert(
  findCheapestPrice(4, [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], 0, 3, 1) === 700,
  "Falhou no caso padrão com 1 parada"
);
console.assert(
  findCheapestPrice(3, [[0,1,100],[1,2,100],[0,2,500]], 0, 2, 0) === 500,
  "Falhou no voo direto (k = 0)"
);
console.assert(
  findCheapestPrice(3, [[0,1,100],[1,2,100]], 0, 2, 0) === -1,
  "Falhou quando não há rota dentro do limite k"
);