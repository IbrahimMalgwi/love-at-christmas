import React, { useState, useEffect } from 'react';
import { domMax, LayoutGroup, LazyMotion, m as motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Container, Modal, Reveal, SectionHeading, Skeleton } from '../components/ui';
import GalleryImageCard from '../components/gallery/GalleryImageCard';
import GalleryFilter from '../components/gallery/GalleryFilter';
import { firestoreService, collections } from '../services/firestore';

const GalleryPage = () => {
    const [images, setImages] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeId, setActiveId] = useState(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        fetchGalleryData();
    }, []);

    const fetchGalleryData = async () => {
        try {
            // Fetch images with category data
            const imagesData = await firestoreService.getAll(collections.GALLERY_IMAGES);

            // Fetch categories
            const categoriesData = await firestoreService.getAll(collections.GALLERY_CATEGORIES);

            // Map category names to images
            const imagesWithCategories = imagesData.map(image => {
                const category = categoriesData.find(cat => cat.id === image.category_id);
                return {
                    ...image,
                    category_name: category ? category.name : 'Uncategorized',
                    // For Firebase, we might need to map timestamps
                    created_at: image.createdAt || image.created_at
                };
            });

            setImages(imagesWithCategories || []);
            setCategories(categoriesData || []);
        } catch (error) {
            console.error('Error fetching gallery data:', error);
            setImages([]);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredImages = images.filter(image => {
        const matchesCategory = !selectedCategory || image.category_id === selectedCategory;
        const matchesSearch = !searchTerm ||
            image.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            image.description?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesCategory && matchesSearch;
    });

    const activeIndex = filteredImages.findIndex(image => image.id === activeId);
    const activeImage = filteredImages[activeIndex];
    const move = direction => {
        const next = (activeIndex + direction + filteredImages.length) % filteredImages.length;
        setActiveId(filteredImages[next].id);
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-center items-center h-64">
                    <Skeleton label="Loading gallery" />
                </div>
            </div>
        );
    }

    return (
        <Container className="py-12 sm:py-16">
            <SectionHeading as="h1" title="Gallery" description="Photos from the Love at Christmas outreach." />
            <LazyMotion features={domMax}>
                <LayoutGroup>

                    <GalleryFilter
                        categories={categories}
                        selectedCategory={selectedCategory}
                        onCategoryChange={setSelectedCategory}
                        onSearch={setSearchTerm}
                    />

                    {filteredImages.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredImages.map(image => (
                                <Reveal key={image.id} layout={reduced ? false : 'position'}>
                                    <GalleryImageCard image={image} onOpen={event => {
                                        event.currentTarget.focus();
                                        setActiveId(image.id);
                                    }} />
                                </Reveal>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-muted text-lg">
                                {images.length === 0 ? 'No images have been uploaded yet.' : 'No images found matching your criteria.'}
                            </p>
                        </div>
                    )}
                    {activeImage && (
                        <Modal label={activeImage.title || 'Outreach photo'} onClose={() => setActiveId(null)} onKeyDown={event => {
                            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                                event.preventDefault();
                                move(event.key === 'ArrowRight' ? 1 : -1);
                            }
                        }}>
                            <motion.img
                                layoutId={reduced ? undefined : 'gallery-photo-' + activeImage.id}
                                src={activeImage.image_url}
                                alt={activeImage.title || activeImage.description || 'Love at Christmas outreach'}
                                width="640"
                                height="420"
                                className="max-h-[60dvh] w-full rounded-xl object-contain"
                            />
                            <div aria-live="polite" className="mt-4">
                                <h2 className="text-xl font-semibold">{activeImage.title}</h2>
                                {activeImage.description && <p className="text-muted">{activeImage.description}</p>}
                            </div>
                            {filteredImages.length > 1 && (
                                <div className="mt-4 flex items-center justify-between gap-2">
                                    <Button variant="secondary" aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft size={20} /></Button>
                                    <span className="text-sm text-muted">{activeIndex + 1} / {filteredImages.length}</span>
                                    <Button variant="secondary" aria-label="Next photo" onClick={() => move(1)}><ChevronRight size={20} /></Button>
                                </div>
                            )}
                        </Modal>
                    )}
                </LayoutGroup>
            </LazyMotion>
        </Container>
    );
};

export default GalleryPage;