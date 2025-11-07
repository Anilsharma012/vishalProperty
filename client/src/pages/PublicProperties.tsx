import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, Phone, Share2 } from 'lucide-react';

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
}

const ITEMS_PER_PAGE = 12;
const CITIES = ['All', 'Rohtak'];
const TYPES = ['All', 'Apartment', 'House', 'Plot', 'Commercial', 'Rent'];

export default function PublicProperties() {
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    city: 'All',
    type: 'All',
    priceMin: 0,
    priceMax: 1000000000,
    search: '',
  });

  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ['/api/properties'],
  });

  useEffect(() => {
    applyFilters();
  }, [properties, filters]);

  const applyFilters = () => {
    let filtered = properties;

    if (filters.city !== 'All') {
      filtered = filtered.filter(p => p.location.includes(filters.city));
    }

    if (filters.type !== 'All') {
      filtered = filtered.filter(p => p.propertyType === filters.type);
    }

    filtered = filtered.filter(
      p => (p.price || 0) >= filters.priceMin && (p.price || 0) <= filters.priceMax
    );

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.title.toLowerCase().includes(searchLower) ||
          p.location?.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredProperties(filtered);
    setCurrentPage(1);
  };

  const paginatedProperties = filteredProperties.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE);

  const handleShare = (property: Property) => {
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
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Properties</h1>
          <p className="text-gray-600 mt-2">Browse available properties in Rohtak</p>
        </div>
      </div>

      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 space-y-3">
          <div className="grid md:grid-cols-5 gap-3">
            <Input
              placeholder="Search by title, location..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
            <select
              className="border rounded px-3 py-2"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            >
              {CITIES.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <select
              className="border rounded px-3 py-2"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              {TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <Input
              type="number"
              placeholder="Min Price (₹)"
              value={filters.priceMin || ''}
              onChange={(e) => setFilters({ ...filters, priceMin: Number(e.target.value) })}
            />
            <Input
              type="number"
              placeholder="Max Price (₹)"
              value={filters.priceMax || ''}
              onChange={(e) => setFilters({ ...filters, priceMax: Number(e.target.value) })}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="text-center py-12">Loading properties...</div>
        ) : paginatedProperties.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No properties found matching your criteria</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-6">
              {paginatedProperties.map((property) => (
                <Card key={property.id} className="overflow-hidden">
                  <div className="h-48 bg-gray-200">
                    <img
                      src={property.images[0] || '/placeholder.svg'}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-bold text-lg">{property.title}</h3>
                      <p className="text-sm text-gray-600">{property.location}</p>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-xl font-bold text-blue-600">
                        ₹{property.price.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">
                        {property.area} {property.areaUnit || 'sq ft'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/property/${property.id}`} className="flex-1">
                        <Button className="w-full">View Details</Button>
                      </Link>
                      <Button variant="outline" size="icon" onClick={() => handleShare(property)}>
                        <Share2 size={20} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                >
                  Previous
                </Button>
                <span className="py-2 px-4">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
