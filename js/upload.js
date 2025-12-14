async function uploadFile(file){
    let formData = new FormData();
    formData.append('file', file);

    let res = await fetch('backend/upload.php', {
        method: 'POST', body: formData
    });
    return res.json();
}
