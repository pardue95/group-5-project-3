import React, { useState } from 'react';
import GiftsList from '../components/GiftsList';
import { useQuery, useMutation } from '@apollo/client';
import { useParams } from 'react-router-dom';
import { QUERY_ME, QUERY_ONE_WISHLIST } from '../utils/queries';
import { REMOVE_GIFT, TOGGLE_PURCHASED } from '../utils/mutations';
import Auth from '../utils/auth';
import {
    HStack,
    VStack,
    Box,
    Heading,
    Text,
    Button,
    Stack
} from '@chakra-ui/react'
import "@fontsource/josefin-sans"

const EditWishlist = () => {
    const { id: wishlistID } = useParams();
    const [removeGift] = useMutation(REMOVE_GIFT);
    const [togglePurchased] = useMutation(TOGGLE_PURCHASED);
    const [purchaseError, setPurchaseError] = useState('');
    const { loading: meLoading, data: meData } = useQuery(QUERY_ME);
    const user = meData?.me || {};
    const { loading: wishlistLoading, data: wishlistData } = useQuery(QUERY_ONE_WISHLIST, {
        variables: { id: wishlistID }
    });

    if (wishlistLoading || meLoading) {
        return <div>Loading...</div>;
    }

    if (!wishlistData?.userWishlist) {
        return <div>That wishlist doesn't exist.</div>;
    }

    const presentsArray = wishlistData.userWishlist?.presents;
    var yourWishlist = false;


    for (let i = 0; i < user.userWishlists?.length; i++) {
        const meWishlistID = user.userWishlists[i]._id;

        if (wishlistID === meWishlistID) {
            yourWishlist = true;
        }
    }

    var babyGender = "";
    if (wishlistData?.userWishlist.gender === "N/A") {
        babyGender = "Baby";
    } else {
        babyGender = wishlistData?.userWishlist.gender
    }

    const handleTogglePurchased = async (giftId) => {
        setPurchaseError('');
        try {
            await togglePurchased({ variables: { giftId } });
        } catch (e) {
            setPurchaseError(e.message);
        }
    };

    if (!yourWishlist) {
        return (
            <HStack>
                <VStack>
                    <Stack>
                        <Box
                            align={'center'}>
                            <Heading
                                align={'center'}
                                fontSize='3xl'>
                            Its A... {babyGender} 
                            </Heading>
                            <Text
                                fontSize='lg'
                                align={'center'}>
                                Title: {wishlistData?.userWishlist.title}  
                            </Text>
                            <Text
                                fontSize='lg'
                                align={'center'}>
                                Description: {wishlistData?.userWishlist.description}  
                            </Text>
                        </Box>
                        <Text
                            fontSize='md'
                            align={'center'}>
                            {Auth.loggedIn()
                                ? 'Click a gift once you have bought it, so nobody else buys it too. Click it again to undo.'
                                : 'Log in to mark the gifts you buy.'}
                        </Text>
                        {purchaseError && (
                            <Text color='red.500' align={'center'}>{purchaseError}</Text>
                        )}
                        <Box>
                            {presentsArray.map(gift => {
                                const boughtByMe = !!gift.purchasedBy;
                                const boughtByOther = gift.purchased && !boughtByMe;
                                return (
                                <Button
                                    m={1}
                                    width='150px'
                                    height='200px'
                                    whiteSpace='normal'
                                    className='button'
                                    key={gift._id}
                                    colorScheme={gift.purchased ? 'green' : 'gray'}
                                    isDisabled={!Auth.loggedIn() || boughtByOther}
                                    onClick={() => handleTogglePurchased(gift._id)}>
                                    <Box>
                                        <Text fontWeight='bold'>{gift.title}</Text>
                                        <Text fontSize='sm'>{gift.description}</Text>
                                        <Text fontSize='sm' mt={2}>
                                            {boughtByMe ? 'You bought this ✓' : boughtByOther ? 'Already purchased ✓' : 'Not purchased yet'}
                                        </Text>
                                    </Box>
                                </Button>
                                );
                            })}
                        </Box>
                    </Stack>
                </VStack>
            </HStack>
        )
    }

    const handleRemove = async (event) => {
        const selectedId = event.target.attributes.giftId.nodeValue;
        try {
            await removeGift({
                variables: {
                    GiftId: selectedId
                }
            });
        } catch (e) {
            console.error(e);
        }

        window.location.replace(`/editWishlist/${wishlistID}`);
    };

    return (
        <HStack>
                <VStack>
                    <Stack>
                        <Box>
                            <Heading
                                align={'center'}
                                fontSize='3xl'>
                            Editing {wishlistData?.userWishlist.title}'s Wishlist 
                            </Heading>
                            <Text
                                align={'center'}
                                fontSize='3xl'>
                                Added Gifts  
                            </Text>
                            <Box>
                                {presentsArray.map(gift => (
                                    <Button
                                        m={1}
                                        className='buttonDelete'
                                        id='giftBox'
                                        key={gift._id}
                                        giftId={gift._id}
                                        title={gift.title}
                                        description={gift.description}
                                        image={gift.image}
                                        onClick={handleRemove}>
                                        {gift.title}
                                        <br /> <br />
                                        {gift.description}
                                        {gift.purchased ? ' (purchased)' : ''}
                                    </Button>
                                    ))
                                }
                        </Box>
                        <Box>
                            <Heading
                                align={'center'}
                                fontSize='2xl'>
                            Select any gift you wish to add to your wishlist!
                            </Heading>
                            <Heading
                                m={2}
                                align={'center'}
                                fontSize='md'>
                            You can add multiple of any item by simply clicking it again
                            </Heading>
                                <GiftsList 
                                wishlistID={wishlistID} 
                                key={user._id} 
                                userID={user._id}>
                                </GiftsList>
                            </Box>
                        </Box>
                    </Stack>
                </VStack>
            </HStack>
    );
};
        

export default EditWishlist;

