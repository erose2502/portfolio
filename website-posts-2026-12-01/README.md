Social posts (Instagram and Facebook, 1080x1350)

Two ways to edit:

1. Canva. The carousels are uploaded to Canva as editable designs (links in the
   chat where they were made). Edit text and swap images there, then download
   as PNG.

2. This folder. Every word and image on the slides is plain HTML in posts.html.
   Each slide is a <section class="slide" data-s="..."> block:
     get-1 to get-5      What you get carousel
     plaith-1, plaith-2  Elijah x Plaith carousel
   Change the text or an image path (images come from ../images), then run:
     ./render.sh         PNGs into out/
   Preview one slide in a browser: open posts.html?s=get-3
   PDFs (one page per slide, for Canva import):
     open posts.html?print=1&only=get   then Print > Save as PDF, or rerun the
     Chrome command in the chat history.

Captions are in out/captions.txt.
