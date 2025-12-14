async function register(username, email, password){
    let formData = new FormData();
    formData.append('username', username);
    formData.append('email', email);
    formData.append('password', password);

    let res = await fetch('core/auth.php?action=register', {
        method: 'POST', body: formData
    });
    return res.json();
}

async function login(email, password){
    let formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    let res = await fetch('core/auth.php?action=login', {
        method: 'POST', body: formData
    });
    return res.json();
}
