<script setup>
import { ref } from 'vue';
import { addDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/firebase';

const title = ref('');
const excerpt = ref('');
const category = ref(2);
const featured = ref(false);
const publishedDate = ref('');
const readTime = ref('');
const sectionHeading = ref('');
const sectionContent = ref('');
const errorMessage = ref('');
const successMessage = ref('');
const isSaving = ref(false);

function formatPublishedDate(dateValue) {
    const [year, month, day] = dateValue.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}

function createSlug(value) {
    const slug = value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    return slug || `post-${Date.now()}`;
}

async function addNewPost() {
    errorMessage.value = '';
    successMessage.value = '';

    const postTitle = title.value.trim();

    if (
        !postTitle ||
        !excerpt.value.trim() ||
        !publishedDate.value ||
        !readTime.value.trim() ||
        !sectionHeading.value.trim() ||
        !sectionContent.value.trim()
    ) {
        errorMessage.value = 'Please complete all fields.';
        return;
    }

    isSaving.value = true;

    try {
        const slug = createSlug(postTitle);
        const matchingPosts = await getDocs(query(
            collection(db, 'blogposts'),
            where('slug', '==', slug)
        ));

        if (!matchingPosts.empty) {
            errorMessage.value = 'A post with this URL already exists. Please use a different title.';
            return;
        }

        await addDoc(collection(db, 'blogposts'), {
            category: category.value,
            excerpt: excerpt.value.trim(),
            featured: featured.value,
            publishedAt: formatPublishedDate(publishedDate.value),
            readTime: readTime.value.trim(),
            sections: {
                content: sectionContent.value.trim(),
                heading: sectionHeading.value.trim()
            },
            title: postTitle,
            slug
        });

        title.value = '';
        excerpt.value = '';
        category.value = 2;
        featured.value = false;
        publishedDate.value = '';
        readTime.value = '';
        sectionHeading.value = '';
        sectionContent.value = '';
        successMessage.value = 'Post saved successfully.';
    } catch (error) {
        console.error('Failed to save blog post:', error);
        errorMessage.value = error instanceof Error
            ? error.message
            : 'An unexpected error occurred while saving the post.';
    } finally {
        isSaving.value = false;
    }
}
</script>

<template>
    <div class="form-container">
        <form class="post-form" @submit.prevent="addNewPost">
            <h2>New Blog Post</h2>

            <div class="form-field">
                <label for="form-title">Title</label>
                <input id="form-title" v-model="title" type="text" placeholder="Enter a title" />
            </div>

            <div class="form-row">
             <div class="form-field">
                <label for="form-excerpt">Excerpt</label>
                <input id="form-excerpt" v-model="excerpt" rows="4" placeholder="Enter an excerpt" />
            </div>

                <div class="form-field">
                    <label for="form-category">Category</label>
                    <select id="form-category" v-model.number="category">
                        <option :value="1">Development</option>
                        <option :value="2">Design</option>
                        <option :value="3">Blog</option>
                        <option :value="4">Game</option>
                    </select>
                </div>

                <div class="form-field">
                    <label for="form-published-date">Published at</label>
                    <input id="form-published-date" v-model="publishedDate" type="date" />
                </div>

                                <div class="form-field">
                    <label for="form-read-time">Read time</label>
                    <input id="form-read-time" v-model="readTime" type="text" placeholder="5 minutes read" />
                </div>

            </div>

            <div class="form-row">
                <label class="featured-field" for="form-featured">
                    <input id="form-featured" v-model="featured" type="checkbox" />
                    Latest Post?
                </label>
            </div>

            <div class="form-field">
                <label for="form-section-heading">Section heading</label>
                <input id="form-section-heading" v-model="sectionHeading" type="text" placeholder="Enter a section heading" />
            </div>

            <div class="form-field">
                <label for="form-section-content">Section content</label>
                <textarea id="form-section-content" v-model="sectionContent" rows="7" placeholder="Write the section content"></textarea>
            </div>

            <button class="submit-button" :disabled="isSaving" type="submit">
                {{ isSaving ? 'Saving...' : 'Post' }}
            </button>

            <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
            <p v-if="successMessage" class="success" role="status">{{ successMessage }}</p>
        </form>
    </div>
</template>

<style scoped>
* {
    box-sizing: border-box;
}

.form-container {
    max-width: 760px;
    margin: 32px auto;
    padding: 0 16px;
}

.post-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 28px;
    border: 1px solid #dfe3ea;
    border-radius: 10px;
    background: #303030;
    box-shadow: 0 4px 16px rgba(31, 41, 55, 0.08);
}

.post-form h2 {
    margin: 0 0 4px;
    color: #dfdfdf;
}

.form-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.form-field label,
.featured-field {
    color: #dfdfdf;
    font-size: 14px;
    font-weight: 600;
}

.form-field input,
.form-field textarea,
.form-field select {
    width: 100%;
    border: 1px solid #cbd2dc;
    border-radius: 6px;
    background: #242424;
    color: #dfdfdf;
    font: inherit;
}

.form-field input,
.form-field select {
    height: 42px;
    padding: 0 11px;
}

.form-field textarea {
    resize: vertical;
    padding: 10px 11px;
}

.form-field input:focus,
.form-field textarea:focus,
.form-field select:focus {
    border-color: #5b67d8;
    outline: 2px solid #e8eaff;
}

.featured-field {
    display: flex;
    height: 42px;
    align-items: center;
    align-self: end;
    gap: 8px;
}

.featured-field input {
    width: 16px;
    height: 16px;
}

.submit-button {
    align-self: flex-start;
    min-height: 42px;
    padding: 0 18px;
    border: 0;
    border-radius: 6px;
    background: #5b67d8;
    color: #ffffff;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
}

.submit-button:hover:not(:disabled) {
    background: #4c57bd;
}

.submit-button:disabled {
    cursor: wait;
    opacity: 0.65;
}

.error {
    margin: 0;
    color: #b42318;
}

.success {
    margin: 0;
    color: #18794e;
}

@media (max-width: 600px) {
    .form-container {
        margin: 16px auto;
        padding: 0 10px;
    }

    .post-form {
        padding: 20px;
    }

    .form-row {
        grid-template-columns: 1fr;
    }

    .submit-button {
        width: 100%;
    }
}
</style>