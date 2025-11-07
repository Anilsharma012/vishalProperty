import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, Phone, Share2, ChevronLeft, ChevronRight } from 'lucide-react';

interface Property {
  id: string;
  title: string;
  description?: string;
  price: number;
  location: string;
  area: number;
  areaUnit?: string;
  propertyType: string;
  status: string;
  images: string[];
  mapLink?: string;
}

export default function PropertyDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data: property, isLoading } = useQuery<Property>({
    queryKey: ['/api/properties', slug],
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading property details...</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Property not found</p>
          <Button onClick={() => navigate('/properties')}>Back to Properties</Button>
        </div>
      </div>
    );
  }

  const images = property.images || [];
  const hasImages = images.length > 0;
  const currentImage = hasImages ? images[currentImageIndex] : 'https://via.placeholder.com/800x600?text=No+Image';

  const nextImage = () => {
    if (hasImages) setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    if (hasImages) setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: property.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/properties')}
            className="gap-2 mb-4"
          >
            <ChevronLeft size={20} />
            Back to Properties
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-gray-200 rounded-lg overflow-hidden h-96 relative group">
          <img
            src={currentImage}
            alt={property.title}
            className="w-full h-full object-cover"
          />
          {hasImages && images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
        </div>

        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
                <p className="text-gray-600">{property.location}</p>
              </div>
              <Button variant="outline" size="icon" onClick={handleShare}>
                <Share2 size={20} />
              </Button>
            </div>

            <div className="flex gap-8 py-4 border-t border-b">
              <div>
                <p className="text-sm text-gray-600">Price</p>
                <p className="text-2xl font-bold text-blue-600">
                  ₹{property.price.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Area</p>
                <p className="text-xl font-semibold">
                  {property.area} {property.areaUnit || 'sq ft'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Type</p>
                <p className="text-xl font-semibold capitalize">{property.propertyType}</p>
              </div>
            </div>

            {property.description && (
              <div>
                <h2 className="text-xl font-bold mb-2">Description</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{property.description}</p>
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <Button className="flex-1 gap-2" size="lg">
                <MessageCircle size={20} />
                WhatsApp Inquiry
              </Button>
              <Button variant="outline" className="flex-1 gap-2" size="lg">
                <Phone size={20} />
                Call Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
