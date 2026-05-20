import { useTheme } from "./theme-provider"
import { Button } from "./ui/button";
import { HiSun } from "react-icons/hi";
import { BsMoonFill } from "react-icons/bs";


export const ThemeSetter = () => {
    const { theme, setTheme } = useTheme();

    const handleThemeChange = () => {
        if (theme === 'dark') {
            setTheme('light')
        } else {
            setTheme('dark')
        }
    }
    return (
        <Button onClick={handleThemeChange} className="cursor-pointer rounded-full" variant="outline" size="icon">
            {theme === 'dark' ? <HiSun className="h-5 w-5" /> : <BsMoonFill className="h-5 w-5" />}
        </Button>
    )
}