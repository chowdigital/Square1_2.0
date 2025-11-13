import groq from "groq";

// Adjust the `_type` and fields below to match your Sanity schema if different.
// We spread all fields first and then explicitly set "slug" to slug.current so
// the slug becomes a plain string instead of the Sanity slug object.
export const allPagesQuery = groq`*[_type == "page"]{..., "slug": slug.current} | order(_createdAt desc)`;

export const singlePageQuery = groq`*[_type == "page" && slug.current == $slug][0]{..., "slug": slug.current}`;

// Post queries for news section
export const allPostsQuery = groq`*[_type == "post"]{
  ...,
  "slug": slug.current,
  "publishedAt": publishedAt,
  "excerpt": excerpt
} | order(publishedAt desc)`;

export const singlePostQuery = groq`*[_type == "post" && slug.current == $slug][0]{
  ...,
  "slug": slug.current,
  "publishedAt": publishedAt
}`;

// Services queries
export const allServicesQuery = groq`*[_type == "service"]{
  ...,
  "slug": slug.current
} | order(title asc)`;

export const singleServiceQuery = groq`*[_type == "service" && slug.current == $slug][0]{
  ...,
  "slug": slug.current
}`;
