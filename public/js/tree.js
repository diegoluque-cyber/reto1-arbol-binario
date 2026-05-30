class Node {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
    }
}

class BinaryTree {
    constructor() {
        this.root = null;
    }

    insert(value) {
        const newNode = new Node(value);
        if (!this.root) {
            this.root = newNode;
            return true;
        }
        return this._insertNode(this.root, newNode);
    }

    _insertNode(node, newNode) {
        if (newNode.value < node.value) {
            if (!node.left) {
                node.left = newNode;
                return true;
            } else {
                return this._insertNode(node.left, newNode);
            }
        } else if (newNode.value > node.value) {
            if (!node.right) {
                node.right = newNode;
                return true;
            } else {
                return this._insertNode(node.right, newNode);
            }
        }
        return false;
    }

    search(value) {
        return this._searchNode(this.root, value);
    }

    _searchNode(node, value) {
        if (!node) return null;
        if (value === node.value) return node;
        return value < node.value 
            ? this._searchNode(node.left, value) 
            : this._searchNode(node.right, value);
    }

    delete(value) {
        this.root = this._deleteNode(this.root, value);
    }

    _deleteNode(node, value) {
        if (!node) return null;
        if (value < node.value) {
            node.left = this._deleteNode(node.left, value);
        } else if (value > node.value) {
            node.right = this._deleteNode(node.right, value);
        } else {
            if (!node.left && !node.right) return null;
            if (!node.left) return node.right;
            if (!node.right) return node.left;
            let temp = this._findMin(node.right);
            node.value = temp.value;
            node.right = this._deleteNode(node.right, temp.value);
        }
        return node;
    }

    _findMin(node) {
        while (node.left) node = node.left;
        return node;
    }

    getInorder(node = this.root, res = []) {
        if (node) { this.getInorder(node.left, res); res.push(node.value); this.getInorder(node.right, res); }
        return res;
    }

    getPreorder(node = this.root, res = []) {
        if (node) { res.push(node.value); this.getPreorder(node.left, res); this.getPreorder(node.right, res); }
        return res;
    }

    getPostorder(node = this.root, res = []) {
        if (node) { this.getPostorder(node.left, res); this.getPostorder(node.right, res); res.push(node.value); }
        return res;
    }
}

const tree = new BinaryTree();
const svg = document.getElementById('tree-svg');

function showNotification(msg, type = 'info') {
    const container = document.getElementById('notification-container');
    const toast = document.createElement('div');
    toast.className = `toast-custom toast-${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span> ${msg}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function insertNode() {
    const input = document.getElementById('valueInput');
    const value = parseInt(input.value);
    if (isNaN(value)) return;
    
    if (tree.insert(value)) {
        showNotification(`Nodo ${value} insertado correctamente`, 'success');
        render();
        input.value = '';
    } else {
        showNotification(`El valor ${value} ya existe`, 'error');
    }
}

function deleteNode(valFromClick = null) {
    const value = valFromClick || parseInt(document.getElementById('valueInput').value);
    if (isNaN(value)) return;

    tree.delete(value);
    showNotification(`Nodo ${value} eliminado`, 'info');
    render();
    if (!valFromClick) document.getElementById('valueInput').value = '';
}

function searchNode() {
    const value = parseInt(document.getElementById('valueInput').value);
    if (isNaN(value)) return;

    const foundNode = tree.search(value);
    if (foundNode) {
        showNotification(`¡Nodo ${value} encontrado!`, 'success');
        render(value);
    } else {
        showNotification(`El nodo ${value} no existe`, 'error');
        render(null);
    }
}

async function runTraversal(type) {
    let resultValues = [];
    
    // Reset badges
    document.querySelectorAll('.formula-badge').forEach(b => b.classList.remove('formula-active'));
    document.getElementById(`badge-${type}`).classList.add('formula-active');

    switch(type) {
        case 'inorder': resultValues = tree.getInorder(); break;
        case 'preorder': resultValues = tree.getPreorder(); break;
        case 'postorder': resultValues = tree.getPostorder(); break;
    }

    const resultDiv = document.getElementById('traversalResult');
    resultDiv.innerText = '';
    showNotification(`Ejecutando ${type} (${document.getElementById(`badge-${type}`).innerText})`, 'info');

    for (let i = 0; i < resultValues.length; i++) {
        const val = resultValues[i];
        highlightNodeSequentially(val);
        resultDiv.innerText += (i === 0 ? "" : " → ") + val;
        await new Promise(r => setTimeout(r, 800));
    }
    showNotification(`Recorrido ${type} completado`, 'success');
    setTimeout(() => {
        render();
        document.querySelectorAll('.formula-badge').forEach(b => b.classList.remove('formula-active'));
    }, 1500);
}

function highlightNodeSequentially(value) {
    const groups = document.querySelectorAll('.node-group');
    groups.forEach(g => {
        if (parseInt(g.getAttribute('data-value')) === value) {
            g.classList.add('visiting');
            setTimeout(() => g.classList.remove('visiting'), 800);
        }
    });
}

function render(highlightValue = null) {
    svg.innerHTML = '';
    if (!tree.root) return;
    calculatePositions(tree.root, 500, 50, 400);
    drawEdges(tree.root);
    drawNodes(tree.root, highlightValue);
}

function calculatePositions(node, x, y, sp) {
    if (!node) return;
    node.x = x; node.y = y;
    if (node.left) calculatePositions(node.left, x - sp / 2, y + 70, sp / 2);
    if (node.right) calculatePositions(node.right, x + sp / 2, y + 70, sp / 2);
}

function drawEdges(node) {
    if (!node) return;
    if (node.left) { createLine(node.x, node.y, node.left.x, node.left.y); drawEdges(node.left); }
    if (node.right) { createLine(node.x, node.y, node.right.x, node.right.y); drawEdges(node.right); }
}

function createLine(x1, y1, x2, y2) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1); line.setAttribute("y1", y1); line.setAttribute("x2", x2); line.setAttribute("y2", y2);
    line.setAttribute("class", "edge-line");
    svg.appendChild(line);
}

function drawNodes(node, highlightValue) {
    if (!node) return;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "node-group" + (node.value === highlightValue ? " highlight" : ""));
    g.setAttribute("data-value", node.value);
    g.style.cursor = "pointer";
    g.onclick = () => deleteNode(node.value);

    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", node.x); c.setAttribute("cy", node.y); c.setAttribute("r", 25);
    c.setAttribute("class", "node-circle");
    
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = `Click para eliminar nodo ${node.value}`;
    g.appendChild(title);

    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", node.x); t.setAttribute("y", node.y); t.setAttribute("class", "node-text");
    t.textContent = node.value;

    g.appendChild(c); g.appendChild(t); svg.appendChild(g);
    drawNodes(node.left, highlightValue); drawNodes(node.right, highlightValue);
}

[40, 20, 60, 10, 30, 50, 70].forEach(v => tree.insert(v));
render();