// ----- Sections object -----
const sections = {
    about_intro: {
        view: document.getElementById('about_intro_view'),
        edit: document.getElementById('about_intro_edit'),
        save: document.getElementById('about_intro_save'),
        deleteBtn: document.getElementById('about_intro_delete')
    },
    about_image: {
        view: document.getElementById('about_image_view'),
        upload: document.getElementById('about_image_upload')
    },
    about_history: {
        view: document.getElementById('about_history_view'),
        edit: document.getElementById('about_history_edit'),
        save: document.getElementById('about_history_save'),
        deleteBtn: document.getElementById('about_history_delete')
    },
    projects: {
        view: document.getElementById('projects_view'),
        edit: document.getElementById('projects_edit'),
        save: document.getElementById('projects_save'),
        deleteBtn: document.getElementById('projects_delete')
    },
    education: {
        view: document.getElementById('education_view'),
        edit: document.getElementById('education_edit'),
        save: document.getElementById('education_save'),
        deleteBtn: document.getElementById('education_delete')
    },
    techskills: {
        view: document.getElementById('techskills_view'),
        edit: document.getElementById('techskills_edit'),
        save: document.getElementById('techskills_save'),
        deleteBtn: document.getElementById('techskills_delete')
    }
};

// ----- Get Section Data -----
async function getSection(section_name) {
    try {
        let res = await fetch(`core/sections.php?action=get&section=${section_name}`);
        let data = await res.json();
        return data.section ?? null;
    } catch (err) {
        console.error('Failed to load section', section_name, err);
        return null;
    }
}

// ----- Upload File -----
async function uploadFile(file) {
    try {
        let formData = new FormData();
        formData.append('file', file);

        let res = await fetch('core/upload.php', { method: 'POST', body: formData });
        return await res.json();
    } catch (err) {
        console.error('Upload failed', err);
        return { status: 'error' };
    }
}

// ----- Update Section -----
async function updateSection(section_name, content = '', images = null) {
    try {
        let formData = new FormData();
        formData.append('section_name', section_name);
        formData.append('content', content);

        // ✅ Only send images if they exist
        if (images !== null) {
            formData.append('images', JSON.stringify(images));
        }

        let res = await fetch('core/sections.php?action=update', {
            method: 'POST',
            body: formData
        });

        let data = await res.json();

        if (data.status === 'success') {
            alert('Saved successfully!');

            const section = sections[section_name];
            if (!section) return;

            // Image section
            if (section_name === 'about_image' && images && images.length > 0) {
                section.view.innerHTML = images
                    .map(i => `<img src="${i}" style="max-width:100%; margin-bottom:10px;">`)
                    .join('');
            } 
            // Text sections
            else if (section.edit) {
                section.view.innerHTML = formatContent(content);
                section.view.style.display = 'block';
                section.edit.style.display = 'none';
                section.save.style.display = 'none';
                section.deleteBtn.style.display = 'none';
            }
        } else {
            alert('Error saving: ' + (data.message || 'Unknown error'));
        }
    } catch (err) {
        console.error('Update failed', err);
        alert('Failed to save content.');
    }
}


// ----- Delete Section -----
async function deleteSection(section_name) {
    if (!confirm('Are you sure you want to delete this section?')) return;

    try {
        let formData = new FormData();
        formData.append('section_name', section_name);

        let res = await fetch('core/sections.php?action=delete', {
            method: 'POST',
            body: formData
        });

        let data = await res.json();

        if (data.status === 'success') {
            alert('Deleted successfully!');
            const section = sections[section_name];
            if (!section) return;

            if (section.view) section.view.innerHTML = '';
            if (section.edit) section.edit.value = '';
            if (section.edit) section.edit.style.display = 'none';
            if (section.save) section.save.style.display = 'none';
            if (section.deleteBtn) section.deleteBtn.style.display = 'none';
            if (section.view) section.view.style.display = 'block';
        } else {
            alert('Error deleting: ' + (data.message || 'Unknown error'));
        }
    } catch (err) {
        console.error('Delete failed', err);
        alert('Failed to delete content.');
    }
}

// ----- Load All Sections -----
async function loadAllSections() {
    for (let key in sections) {
        let section = sections[key];
        if (!section) continue;

        let data = await getSection(key);
        if (!data) continue;

        // Populate view
        if (section.view) {
            if (key === 'about_image' && data.images) {
                let imgs = JSON.parse(data.images);
                section.view.innerHTML = imgs
                    .map(i => `<img src="${i}" style="max-width:100%; margin-bottom:10px;">`)
                    .join('');
            } else if (data.content && section.edit) {
                section.view.innerHTML = data.content;
            }
        }

        // Populate edit
        if (section.edit && data.content) {
            section.edit.value = data.content;
        }

        // Click-to-edit
        if (section.view && section.edit && section.save && section.deleteBtn) {
            section.view.style.cursor = 'pointer';
            section.view.addEventListener('click', () => {
                section.view.style.display = 'none';
                section.edit.style.display = 'block';
                section.save.style.display = 'inline-block';
                section.deleteBtn.style.display = 'inline-block';
                section.edit.focus();
            });
        }
    }
}

// ----- Initialize -----
document.addEventListener('DOMContentLoaded', () => {
    loadAllSections();

    // Setup save, delete, and image upload events
    for (let key in sections) {
        const section = sections[key];
        if (!section) continue;

        // Save button
        if (section.save && section.edit) {
            section.save.addEventListener('click', () => updateSection(key, section.edit.value));
        }

        // Delete button
        if (section.deleteBtn) {
            section.deleteBtn.addEventListener('click', () => deleteSection(key));
        }

        // Image upload
        if (section.upload) {
            section.upload.addEventListener('change', async () => {
                if (section.upload.files.length > 0) {
                    let res = await uploadFile(section.upload.files[0]);
                    if (res.status === 'success') {
                        updateSection(key, '', [res.path]);
                    }
                }
            });
        }
    }

    // Show admin controls if logged in
    fetch('core/auth.php?action=check')
        .then(r => r.json())
        .then(d => {
            if (d.loggedIn) {
                document.querySelectorAll('textarea, button, input[type=file]')
                    .forEach(e => e.style.display = 'block');
            }
        });
});

function formatContent(text) {
    if (!text) return '';
    return text
        .split(/\n\s*\n/)
        .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
        .join('');
}

