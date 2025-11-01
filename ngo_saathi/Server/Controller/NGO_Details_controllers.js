import NGODetails from '../Models/NGO_Details.js';
import PublicNGODetails from '../Models/Public_NGO_Details.js';

// Format NGO Details
const formatNGODetails = (ngo) => ({
  ngo_card_img: ngo.ngo_card_img,
  name: ngo.name,
  registrationNumber: ngo.registrationNumber,
  establishedYear: ngo.establishedYear,
  contactDetails: ngo.contactDetails,
  address: ngo.address,
  categories: ngo.categories,
  shortDescription: ngo.shortDescription,
  description: ngo.description,
  goals: ngo.goals,
  socialMedia: ngo.socialMedia,
  achievements: ngo.achievements,
  donationDetails: ngo.donationDetails,
  images: ngo.images,
  volunteerOpportunities: ngo.volunteerOpportunities,
  events: ngo.events,
  activeStatus: ngo.activeStatus,
  createdAt: ngo.createdAt,
  updatedAt: ngo.updatedAt,
  id: ngo._id, // Use id if needed
});

// Get NGOs with Search & Pagination
export const searchNGOs = async (req, res) => {
  const { query = '', page = 1, limit = 10 } = req.query;

  try {
    const filter = query
      ? {
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
          { categories: { $regex: query, $options: 'i' } },
          { 'address.city': { $regex: query, $options: 'i' } },
          { 'address.postalCode': { $regex: query, $options: 'i' } }
        ]
      }
      : {};

    const ngos = await NGODetails.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const totalNGOs = await NGODetails.countDocuments(filter);

    res.status(200).json({
      ngos: ngos.map(formatNGODetails),
      totalPages: Math.ceil(totalNGOs / limit),
      currentPage: Number(page),
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching NGO details', error });
  }
};


// Get a single NGO by Registration Number
export const getNGOByregistrationNumber = async (req, res) => {
  const { registrationNumber } = req.params;
  try {
    // Use findOne to query by registrationNumber
    const ngo = await NGODetails.findOne({ registrationNumber });

    if (!ngo) {
      return res.status(404).json({ message: 'NGO not found' });
    }

    res.status(200).json(ngo); // Return the found NGO
  } catch (error) {
    res.status(500).json({ message: 'Error fetching NGO details', error });
  }
};

// Get NGO by Registration Number for public profile
export const getNGOByRegistrationNumber = async (req, res) => {
  try {
    const { registrationNumber } = req.params;
    
    // First try to get from the Public_NGO_Details collection
    const publicNGO = await PublicNGODetails.findOne({ registrationNumber });
    
    // If found in public collection, return it
    if (publicNGO) {
      return res.status(200).json(publicNGO);
    }
    
    // If not found in public collection, try the original NGO_Details collection
    const ngo = await NGODetails.findOne({ registrationNumber });
    
    if (!ngo) {
      return res.status(404).json({ message: 'NGO not found' });
    }
    
    // Return from the original collection
    res.status(200).json(ngo);
  } catch (error) {
    console.error('Error fetching NGO:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new NGO
export const createNGO = async (req, res) => {
  const ngoData = req.body;
  try {
    const newNGO = new NGODetails(ngoData);
    await newNGO.save();
    res.status(201).json(newNGO);
  } catch (error) {
    res.status(500).json({ message: 'Error creating NGO', error });
  }
};

// Update an existing NGO
export const updateNGO = async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  try {
    const updatedNGO = await NGODetails.findByIdAndUpdate(id, updatedData, {
      new: true,
    });
    if (!updatedNGO) {
      return res.status(404).json({ message: 'NGO not found' });
    }
    res.status(200).json(updatedNGO);
    const formattedNGOs = ngos.map(formatNGODetails); // Format each NGO
    res.status(200).json(formattedNGOs);
  } catch (error) {
    res.status(500).json({ message: 'Error updating NGO', error });
  }
};

// Delete an NGO
export const deleteNGO = async (req, res) => {
  const { registrationNumber } = req.params;
  try {
    const deletedNGO = await NGODetails.findByIdAndDelete(registrationNumber);
    if (!deletedNGO) {
      return res.status(404).json({ message: 'NGO not found' });
    }
    res.status(200).json({ message: 'NGO deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting NGO', error });
  }
};
