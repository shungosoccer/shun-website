// ---------- 共通処理 ----------
function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '{}');
}

function setUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// ---------- register.html ----------
if (document.getElementById('registerForm')) {
    const form = document.getElementById('registerForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('newUsername').value;
        const password = document.getElementById('newPassword').value;
        let users = getUsers();

        if (users[username]) {
            alert('ユーザー名は既に存在します');
            return;
        }

        users[username] = { password: password, tasks: [] };
        setUsers(users);
        alert('登録成功！ログインしてください');
        window.location.href = 'index.html';
    });
}

// ---------- index.html ----------
if (document.getElementById('loginForm')) {
    const form = document.getElementById('loginForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        let users = getUsers();

        if (users[username] && users[username].password === password) {
            localStorage.setItem('currentUser', username);
            window.location.href = 'dashboard.html';
        } else {
            alert('ユーザー名またはパスワードが間違っています');
        }
    });
}

// ---------- dashboard.html ----------
if (document.getElementById('taskForm')) {

    const username = localStorage.getItem('currentUser');
    if (!username) {
        window.location.href = 'index.html';
    } else {
        document.getElementById('currentUser').textContent = username;
    }

    const form = document.getElementById('taskForm');
    const tableBody = document.querySelector('#taskTable tbody');

    function renderTasks() {
        const users = getUsers();
        const tasks = users[username].tasks;

        // 期限順に並べる
        tasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

        tableBody.innerHTML = '';

        const now = new Date();

        tasks.forEach((task, index) => {
            const deadlineDate = new Date(task.deadline);

            // --------------- 状態判定 ----------------
            if (!task.completed && deadlineDate < now) {
                task.status = "未提出";
            } else if (task.completed) {
                task.status = "完了";
            } else {
                task.status = "未完了";
            }

            // 保存
            setUsers(users);

            // 行生成
            const tr = document.createElement('tr');

            if (task.status === "未提出") tr.classList.add('overdue');
            if (task.completed) tr.classList.add('completed');

            tr.innerHTML = `
                <td>${task.course}</td>
                <td>${task.title}</td>
                <td>${deadlineDate.toLocaleString()}</td>
                <td>${task.status}</td>
                <td><input type="checkbox" class="completeChk" data-index="${index}" ${task.completed ? 'checked' : ''}></td>
                <td><button class="deleteBtn" data-index="${index}">削除</button></td>
            `;

            tableBody.appendChild(tr);
        });

        // 削除処理
        document.querySelectorAll('.deleteBtn').forEach(btn => {
            btn.addEventListener('click', () => {
                users[username].tasks.splice(btn.dataset.index, 1);
                setUsers(users);
                renderTasks();
            });
        });

        // 完了チェック処理
        document.querySelectorAll('.completeChk').forEach(chk => {
            chk.addEventListener('change', () => {
                const idx = chk.dataset.index;
                users[username].tasks[idx].completed = chk.checked;
                setUsers(users);
                renderTasks();
            });
        });
    }

    // 追加ボタン
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const course = document.getElementById('course').value;
        const title = document.getElementById('title').value;
        const deadline = document.getElementById('deadline').value;

        let users = getUsers();

        users[username].tasks.push({
            course,
            title,
            deadline,
            completed: false,
            status: "未完了"
        });

        setUsers(users);
        renderTasks();
        form.reset();
    });

    // ログアウト
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });

    renderTasks();
}



