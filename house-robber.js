/**
 * Definition for a binary tree node.
 * function TreeNode(val, left, right) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.left = (left===undefined ? null : left)
 *     this.right = (right===undefined ? null : right)
 * }
 */
/**
 * @param {TreeNode} root
 * @return {number}
 */
 
// [withRoot, withoutRoot]
var rob = function(root) {
    function visit(node) {
        if (!node.left && !node.right) return [node.val, 0];
        let left = node.left ? visit(node.left) : [0, 0];

        let right = node.right ? visit(node.right) : [0, 0];
        

        return [node.val + left[1] + right[1], Math.max(left[0], left[1]) + Math.max(right[0], right[1])];
    }

    let val = visit(root);

    return Math.max(val[0], val[1]);
};
