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
    <div class="container">
    <form @submit.prevent="addNewPost">
        <label for="form-title">Title</label>
        <input id="form-title" v-model="title" type="text" placeholder="Enter a title" />

        <br>

        <label for="form-excerpt">Excerpt</label>
        <textarea id="form-excerpt" v-model="excerpt" placeholder="Enter an excerpt"></textarea>

        <br>
        
        <label for="form-category">Category</label>
        <select id="form-category" v-model.number="category">
            <option :value="1">Development</option>
            <option :value="2">Design</option>
            <option :value="3">Blog</option>
            <option :value="4">Game</option>
        </select>

        <br>
        
        <label for="form-featured">
            <input id="form-featured" v-model="featured" type="checkbox" />
            Featured
        </label>

        <br>
        
        <label for="form-published-date">Published at</label>
        <input id="form-published-date" v-model="publishedDate" type="date" />

        <br>
        
        <label for="form-read-time">Read time</label>
        <input id="form-read-time" v-model="readTime" type="text" placeholder="5 minutes read" />

        <br>
        
        <label for="form-section-heading">Section heading</label>
        <input id="form-section-heading" v-model="sectionHeading" type="text" placeholder="Enter a section heading" />

        <br>
        
        <label for="form-section-content">Section content</label>
        <textarea id="form-section-content" v-model="sectionContent" placeholder="Write the section content"></textarea>

        <br>
        
        <button class="btn theme-primary btn-subtle" :disabled="isSaving" type="submit">{{ isSaving ? 'Saving...' : 'New Post' }}</button>

        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
        <p v-if="successMessage" role="status">{{ successMessage }}</p>
    </form>
    </div>
</template>