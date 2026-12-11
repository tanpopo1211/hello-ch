

function showUserId() {
    document.getElementById("userId").textContent = getUserId();
}

function getUserId() {
    let userId = localStorage.getItem("userId");

    if(!userId) {
        userId = crypto.randomUUID();
        localStorage.setItem("userId", userId);
    }

    return userId;
}

async function loadPosts() {
    const res = await fetch("/posts");

    const posts = await res.json();

    const div = document.getElementById("posts");

    div.innerHTML = "";

    posts.forEach(post => {
        div.innerHTML += `
        <div class="post" onclick="openPost(${post.id})">
            <h3>${post.title}</h3>
            <p>${post.content}</p>
            <p>${post.userId}</p>
            <p>${post.createdAt}</p>
        </div>
        `;
    });
}

async function addPost() {
    const userId = localStorage.getItem("userId");

    const title = document.getElementById("title").value;

    const content = document.getElementById("content").value;

    await fetch("/posts", {
        method:"POST",
        headers:{
            "Content-Type": "application/json"
        },
        body:JSON.stringify({
            userId,
            title,
            content
        })
    });
}

function openPost(id) {
    //history.pushState({}, "", `/index.html/post/${id}`);
    document.getElementById("postList").style.display = "none";
    document.getElementById("postView").style.display = "block";
}

function backToList() {
    //再起動の度にindex.htmlの読み込み
    //history.pushState({}, "", `/index.html`);
    document.getElementById("postView").style.display = "none";
    document.getElementById("postList").style.display = "block";
}