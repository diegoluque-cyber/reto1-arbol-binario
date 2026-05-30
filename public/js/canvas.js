const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

class Node {
    constructor(value, x, y) {
        this.value = value;
        this.x = x;
        this.y = y;
        this.left = null;
        this.right = null;
    }
}

class TurtleTree {
    constructor() {
        this.root = null;
    }

    insert(value) {
        if (!this.root) {
            this.root = new Node(value, 500, 60);
            this.recalculate();
            return true;
        }
        let current = this.root;
        while (true) {
            if (value < current.value) {
                if (!current.left) {
                    current.left = new Node(value, 0, 0);
                    break;
                }
                current = current.left;
            } else if (value > current.value) {
                if (!current.right) {
                    current.right = new Node(value, 0, 0);
                    break;
                }
                current = current.right;
            } else return false;
        }
        this.recalculate();
        return true;
    }

    delete(value) {
        this.root = this._deleteNode(this.root, value);
        this.recalculate();
    }

    _deleteNode(node, value) {
        if (!node) return null;
        if (value < node.value) node.left = this._deleteNode(node.left, value);
        else if (value > node.value) node.right = this._deleteNode(node.right, value);
        else {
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

    recalculate() {
        if (this.root) this._setPositions(this.root, 500, 60, 250);
    }

    _setPositions(node, x, y, spacing) {
        if (!node) return;
        node.x = x;
        node.y = y;
        this._setPositions(node.left, x - spacing, y + 80, spacing / 2);
        this._setPositions(node.right, x + spacing, y + 80, spacing / 2);
    }

    getPreorder(node = this.root, res = []) {
        if (node) { res.push(node); this.getPreorder(node.left, res); this.getPreorder(node.right, res); }
        return res;
    }

    getInorder(node = this.root, res = []) {
        if (node) { this.getInorder(node.left, res); res.push(node); this.getInorder(node.right, res); }
        return res;
    }

    getPostorder(node = this.root, res = []) {
        if (node) { this.getPostorder(node.left, res); this.getPostorder(node.right, res); res.push(node); }
        return res;
    }
}

const myTree = new TurtleTree();
[50, 30, 70, 20, 40, 60, 80].forEach(v => myTree.insert(v));

let turtle = { x: 500, y: 60, visible: false };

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

function drawTurtle(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#059669";
    [[-12, -12], [12, -12], [-12, 12], [12, 12]].forEach(pos => {
        ctx.beginPath(); ctx.arc(pos[0], pos[1], 5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.beginPath(); ctx.arc(18, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#10b981"; ctx.beginPath(); ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#064e3b"; ctx.stroke();
    ctx.restore();
}

function drawTree() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!myTree.root) return;
    drawEdges(myTree.root);
    drawNodes(myTree.root);
}

function drawEdges(node) {
    if (node.left) { ctx.beginPath(); ctx.moveTo(node.x, node.y); ctx.lineTo(node.left.x, node.left.y); ctx.strokeStyle = "#cbd5e1"; ctx.stroke(); drawEdges(node.left); }
    if (node.right) { ctx.beginPath(); ctx.moveTo(node.x, node.y); ctx.lineTo(node.right.x, node.right.y); ctx.stroke(); drawEdges(node.right); }
}

function drawNodes(node) {
    if (!node) return;
    ctx.beginPath(); ctx.arc(node.x, node.y, 20, 0, Math.PI * 2); ctx.fillStyle = "white"; ctx.fill(); ctx.strokeStyle = "#2563eb"; ctx.stroke();
    ctx.fillStyle = "#1e293b"; ctx.font = "bold 12px Inter"; ctx.textAlign = "center"; ctx.fillText(node.value, node.x, node.y + 4);
    drawNodes(node.left); drawNodes(node.right);
}

async function startTurtleRace(type) {
    if (!myTree.root) return;
    turtle.visible = true;
    let path = (type === 'preorder') ? myTree.getPreorder() : (type === 'inorder') ? myTree.getInorder() : myTree.getPostorder();
    
    for (let target of path) {
        await moveTurtleTo(target.x, target.y);
        ctx.beginPath(); ctx.arc(target.x, target.y, 22, 0, Math.PI * 2); ctx.strokeStyle = "#10b981"; ctx.lineWidth = 3; ctx.stroke();
    }
    turtle.visible = false;
    showNotification(`Recorrido ${type} finalizado`, 'success');
    drawTree();
}

function moveTurtleTo(tx, ty) {
    return new Promise(resolve => {
        let steps = 25, current = 0, sx = turtle.x, sy = turtle.y;
        function frame() {
            if (current++ <= steps) {
                turtle.x = sx + (tx - sx) * (current / steps);
                turtle.y = sy + (ty - sy) * (current / steps);
                drawTree();
                ctx.strokeStyle = "#10b981"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(turtle.x, turtle.y); ctx.stroke();
                drawTurtle(turtle.x, turtle.y);
                requestAnimationFrame(frame);
            } else resolve();
        }
        frame();
    });
}

function insertNode() {
    const input = document.getElementById('valIn');
    const v = parseInt(input.value);
    if (!isNaN(v)) { 
        if(myTree.insert(v)) {
            showNotification(`Nodo ${v} insertado en Canvas`, 'success');
            drawTree(); 
            input.value = '';
        } else {
            showNotification(`El valor ${v} ya existe`, 'error');
        }
    }
}

function deleteNode() {
    const input = document.getElementById('valIn');
    const v = parseInt(input.value);
    if (!isNaN(v)) { 
        myTree.delete(v); 
        showNotification(`Nodo ${v} eliminado del Canvas`, 'info');
        drawTree(); 
        input.value = '';
    }
}

drawTree();