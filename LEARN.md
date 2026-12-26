# Learning MongoDB with the Carousel Generator

This repo's MongoDB lesson: **embedded documents vs references**, updating
nested arrays, and a small aggregation pipeline.

## Exercise zero: connect a real cluster

The Mongoose code mirrors the tested JSON store but has not been run against
a real Atlas cluster yet. Create a free Atlas cluster, put the connection
string in `.env` as `MONGO_URI=...`, run `npm run dev`, register, and save a
project. Then open Atlas → Browse Collections and look at your project
document. Notice the slides sitting inside it as an array.

## Concept 1: embed what you read together

Slides are embedded in the project (`server/src/models.js`, `slideSchema`)
because a carousel is always loaded whole. One query, one document, done.
Compare with the school organizer, where notices reference children because
they are queried across children and deadlines.

Rule of thumb: embed for "part of", reference for "belongs to many / queried
on its own". Ask of every relationship: do I ever need the child without the
parent?

## Concept 2: updating a nested array

`store.updateProject` replaces the whole `slides` array in one write. That is
simple and correct for a small array (max 20 slides). In VS Code, try the
targeted version with the positional operator:

```js
await Project.updateOne(
  { _id: projectId, 'slides.id': slideId },
  { $set: { 'slides.$.title': 'New title' } }
);
```

Then try `$push` to append a slide and `$pull` to remove one. Which reads
better? Which is safer when two tabs edit at once?

## Concept 3: aggregation for most-used themes

`store.themeStats` runs `$match → $group → $sort → $project`. Run it in
Atlas aggregation builder stage by stage and watch the documents change.
Exercise: add a stage that also averages slide count per theme
(`$avg: { $size: '$slides' }`).

## Concept 4: validation in two places

`shared/carousel.mjs` validates in the browser and API; Mongoose enums and
maxlength validate again at the database. Try saving a slide with
`type: 'bogus'` through the API (it normalises to `point`), then directly in
Atlas (Mongoose would reject it). Defence in depth.

## Try-it exercises

1. Add a `tags` array to projects, embed it, and filter by tag in the API.
2. Move BrandKit from referenced-by-user to embedded-in-user. What breaks?
3. Add an index on `(user, theme)` and explain the query it speeds up.
4. Write an aggregation: total slides created per user, top 5.
5. Cap slides at 20 in Mongoose with a custom validator and test it.
