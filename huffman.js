// =====================================================================
// 1. HELPER CLASSES: Node & Min-Priority Queue
// =====================================================================

class HuffmanNode {
  constructor(char, freq, left = null, right = null) {
    this.char = char;   // Character (null for internal nodes)
    this.freq = freq;   // Total frequency count
    this.left = left;   // Left child
    this.right = right; // Right child
  }
}

// Binary Min-Heap implementation for optimal tree building
class MinPriorityQueue {
  constructor() {
    this.heap = [];
  }

  get size() {
    return this.heap.length;
  }

  enqueue(node) {
    this.heap.push(node);
    this._bubbleUp(this.heap.length - 1);
  }

  dequeue() {
    if (this.size === 0) return null;
    if (this.size === 1) return this.heap.pop();

    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this._sinkDown(0);
    return min;
  }

  _bubbleUp(index) {
    while (index > 0) {
      const parentIdx = Math.floor((index - 1) / 2);
      if (this.heap[index].freq >= this.heap[parentIdx].freq) break;
      [this.heap[index], this.heap[parentIdx]] = [this.heap[parentIdx], this.heap[index]];
      index = parentIdx;
    }
  }

  _sinkDown(index) {
    const length = this.heap.length;
    while (true) {
      let smallest = index;
      const left = 2 * index + 1;
      const right = 2 * index + 2;

      if (left < length && this.heap[left].freq < this.heap[smallest].freq) smallest = left;
      if (right < length && this.heap[right].freq < this.heap[smallest].freq) smallest = right;

      if (smallest === index) break;
      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      index = smallest;
    }
  }
}

// =====================================================================
// 2. HUFFMAN ENCODER & DECODER
// =====================================================================

class HuffmanCoder {
  /**
   * Builds the Huffman Tree from input string
   */
  static buildTree(text) {
    if (!text) return null;

    // Step 1: Count character frequencies
    const freqMap = new Map();
    for (const char of text) {
      freqMap.set(char, (freqMap.get(char) || 0) + 1);
    }

    // Step 2: Push single-node trees into Priority Queue
    const pq = new MinPriorityQueue();
    for (const [char, freq] of freqMap.entries()) {
      pq.enqueue(new HuffmanNode(char, freq));
    }

    // Edge case: Only 1 unique character in input string
    if (pq.size === 1) {
      const singleNode = pq.dequeue();
      return new HuffmanNode(null, singleNode.freq, singleNode, null);
    }

    // Step 3: Combine two smallest nodes until 1 tree remains
    while (pq.size > 1) {
      const left = pq.dequeue();
      const right = pq.dequeue();

      const combined = new HuffmanNode(null, left.freq + right.freq, left, right);
      pq.enqueue(combined);
    }

    return pq.dequeue(); // Root node
  }

  /**
   * Traverses Huffman Tree to map characters -> binary string codes
   */
  static generateCodes(root, prefix = "", codeMap = new Map()) {
    if (!root) return codeMap;

    // Leaf node reached
    if (!root.left && !root.right) {
      codeMap.set(root.char, prefix);
      return codeMap;
    }

    if (root.left) this.generateCodes(root.left, prefix + "0", codeMap);
    if (root.right) this.generateCodes(root.right, prefix + "1", codeMap);

    return codeMap;
  }

  /**
   * ENCODE: Converts string to compressed binary representation
   */
  static encode(text) {
    if (!text) return { encodedData: "", tree: null, codeMap: new Map() };

    const tree = this.buildTree(text);
    const codeMap = this.generateCodes(tree);

    let encodedData = "";
    for (const char of text) {
      encodedData += codeMap.get(char);
    }

    return { encodedData, tree, codeMap };
  }

  /**
   * DECODE: Traverses Huffman Tree bit-by-bit to restore original text
   */
  static decode(encodedData, tree) {
    if (!encodedData || !tree) return "";

    let decodedText = "";
    let currentNode = tree;

    for (const bit of encodedData) {
      // Traverse left for 0, right for 1
      currentNode = bit === "0" ? currentNode.left : currentNode.right;

      // Leaf node reached -> add character and reset to root
      if (!currentNode.left && !currentNode.right) {
        decodedText += currentNode.char;
        currentNode = tree;
      }
    }

    return decodedText;
  }
}

// =====================================================================
// 3. DEMO & VERIFICATION
// =====================================================================

const text = "BEEP BOOP BEER!";

console.log("Original Text:", text);
console.log("Original Size:", text.length * 8, "bits (assuming 8-bit ASCII)\n");

// Encode
const { encodedData, tree, codeMap } = HuffmanCoder.encode(text);

console.log("--- Character Bit Maps ---");
console.table(Object.fromEntries(codeMap));

console.log("\nEncoded Bitstream:", encodedData);
console.log("Compressed Size:", encodedData.length, "bits");
console.log("Compression Ratio:", ((1 - encodedData.length / (text.length * 8)) * 100).toFixed(2) + "% reduction");

// Decode
const decodedText = HuffmanCoder.decode(encodedData, tree);
console.log("\nDecoded Output:", decodedText);
console.log("Successful Match:", text === decodedText);