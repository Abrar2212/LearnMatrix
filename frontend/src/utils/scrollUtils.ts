/**
 * Smoothly scrolls to a section on the page.
 * If location and navigate are provided and we're not on the home page,
 * it will first navigate to the home page and then scroll.
 * 
 * @param sectionId The ID of the element to scroll to
 * @param location Current location object (from useLocation)
 * @param navigate Navigation function (from useNavigate)
 */
export const scrollToSection = (
    sectionId: string,
    location?: { pathname: string },
    navigate?: (path: string) => void
) => {
    if (location && navigate && location.pathname !== '/') {
        navigate('/');
        // Wait for navigation and rendering to complete
        setTimeout(() => {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 100);
    } else {
        // Already on home page or navigation not needed
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
};
