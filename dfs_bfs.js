

let adjList = {
    0: ['1'],
    1: ['2'],
    2: ['3','4'],
    3: ['5', '6'],
    4: [],
    5: [],
    6: []
}

// implement both BFS and DFS for the above

function dfs(adjList) {
    const visited = new Set()

    function visit(node) {
        if (visited.has(node)) return
        visited.add(node)
        console.log('visiting ', node);

        const adjacencies = adjList[node]

        adjacencies.forEach( adj => visit(adj))

    }

    for (const a of Object.keys(adjList)) {
        visit(a)
    }

}

console.log('dfs: ')

dfs(adjList)

function bfs(adjList) {
    const visited = new Set();
    const queue = [];

    queue.push('0');
    
    while (queue.length > 0) {
        const value = queue.shift();

        if (visited.has(value)) continue;

        visited.add(value)

        console.log('visiting ', value);

        const adjacencies = adjList[value]

        adjacencies.forEach( adj => queue.push(adj))

    }

    
}
console.log('bfs: ')
bfs(adjList)