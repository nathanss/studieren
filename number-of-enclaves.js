/**
 * @param {number[][]} grid
 * @return {number}
 */
var numEnclaves = function(grid) {
    let adjList = { '0': []};
    let count = 0;
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            if (grid[i][j] === 0) continue;
            adjList[`${i},${j}`] = [];
            if (i - 1 < 0 ||  i + 1 === grid.length ||  j - 1 < 0 || j + 1 === grid[i].length) {
                adjList['0'].push(`${i},${j}`);
                adjList[`${i},${j}`].push('0');
            }
            // look up
            if (i - 1 >= 0 && grid[i - 1][j] === 1) {
                adjList[`${i},${j}`].push(`${i-1},${j}`)
            }
            // look down
            if (i + 1 < grid.length && grid[i + 1][j] === 1) {
                adjList[`${i},${j}`].push(`${i+1},${j}`)
            }
            // look left
            if (j - 1 >= 0 && grid[i][j - 1] === 1) {
                adjList[`${i},${j}`].push(`${i},${j-1}`)
            }
            // look right
            if (j + 1 < grid[i].length && grid[i][j + 1] === 1) {
                adjList[`${i},${j}`].push(`${i},${j+1}`)
            }


        }
    }

    const visited = new Set();

    dfs('0');

    return Object.entries(adjList).length - visited.size;

    function dfs(key) {
        if (visited.has(key)) return;
        visited.add(key);
        for ( const adj of adjList[key]) {
            dfs(adj);
        }
    }


};